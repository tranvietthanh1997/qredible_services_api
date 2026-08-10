/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { AWSError, S3 } from 'aws-sdk';
import { CopyObjectRequest, ManagedUpload } from 'aws-sdk/clients/s3';
import axios from 'axios';
import * as config from 'config';
import * as fs from 'fs';
import * as path from 'path';
import { QueryRunner } from 'typeorm';
import { v4 as uuid } from 'uuid';

import { S3UploadResult } from './dto/S3UploadResult.dto';
import { S3ResourceRo } from './ro/S3Resource.ro';
import { UploadFileResultRo } from './ro/UploadFileResult.ro';
import { S3StorageHelper } from './s3.storage.helper';
import { RedisCacheService } from '../redisCache/RedisCache.service';
import { CacheConstant, EventConstant, FixedValueConstant } from '~common/constants';
import { PlS3ResourceEntity } from '~common/entities/PlS3Resource.entity';
import { DocumentExtension, DOCUMENT_EXTENSION_MINETYPE } from '~common/enums';
import { ApiErrorException } from '~common/exceptions';
import { Lib, ZipUtil, FileUtil, DateUtil } from '~common/helpers';
import PdfUtil from '~common/helpers/Pdf.util';
import { PlS3ResourceRepository } from '~common/repositories/PlS3Resource.repository';
import { BaseService } from '~common/services';
import { ConfigManager } from '~config/ConfigManager';
import * as s3Option from '~config/s3Config';

@Injectable()
export class S3StorageService extends BaseService {
  static readonly MIN_CACHE_SIGNED_URL_SECONDS = 300;
  private readonly s3: AWS.S3;

  private accessTokenExpiration: Date;
  private accessTokenLastUpdated: Date;

  constructor(
    @InjectRepository(PlS3ResourceRepository)
    private readonly plS3ResourceRepository: PlS3ResourceRepository,
    private redisCacheService: RedisCacheService
  ) {
    super();
    this.s3 = new S3(s3Option);
  }

  async uploadFiles(files: Express.Multer.File[], bucketPath: string): Promise<UploadFileResultRo[]> {
    const resultROs: UploadFileResultRo[] = [];
    const tempDir = `${ConfigManager.getTempDir()}${path.sep}${uuid()}`;
    fs.mkdirSync(tempDir, { recursive: true });
    for (const [index, file] of files.entries()) {
      const uploadFileResultRO = new UploadFileResultRo();
      uploadFileResultRO.index = index;
      try {
        const buffer: Buffer = await this.getPdfBuffer(file, tempDir);
        const result = await this.uploadFile(buffer, bucketPath, `${uuid()}-${file.originalname}`);
        uploadFileResultRO.key = result.Key;
        uploadFileResultRO.result = 'SUCCESS';
      } catch (error) {
        uploadFileResultRO.result = 'FAILED';
        uploadFileResultRO.message = error.message;
        this.logger.error(`Failed to upload file to S3 [error=${error.message}]\n${error.stack}`);
      } finally {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
      resultROs.push(uploadFileResultRO);
    }

    return resultROs;
  }

  async getPdfBuffer(pdfFile: Express.Multer.File, tempDir: string): Promise<Buffer> {
    try {
      let buffer: Buffer = pdfFile.buffer;
      if (pdfFile.originalname.toUpperCase().endsWith(DocumentExtension.PDF)) {
        let isValid = await PdfUtil.isValidPdf(buffer);
        if (!isValid) {
          const sourcePdfFile = `${tempDir}/${path.parse(pdfFile.originalname).name}.pdf`;
          const reprintFile = `${tempDir}/${path.parse(pdfFile.originalname).name}_reprint.pdf`;
          fs.writeFileSync(sourcePdfFile, pdfFile.buffer);
          await PdfUtil.reprint(sourcePdfFile, reprintFile);
          buffer = fs.readFileSync(reprintFile);
          isValid = await PdfUtil.isValidPdf(buffer);
          if (!isValid) {
            throw new Error('Pdf file is invalid');
          }
        }
      }
      return buffer;
    } catch (error) {
      this.logger.error(error);
      throw new Error(`This PDF file is corrupted or requires a password for access`);
    }
  }

  async uploadFile(data: Buffer, bucketPath: string, filename: string): Promise<S3.ManagedUpload.SendData> {
    return this.uploadFileBuffer(data, bucketPath, filename);
  }

  async uploadFileBuffer(data: Buffer, bucketPath: string, filename: string): Promise<S3.ManagedUpload.SendData> {
    try {
      const start = Date.now();
      this.logger.log(`Start to upload to AWS S3 [bucketPath=${bucketPath}, filename=${filename}]`);
      const uploadResult = await this.s3
        .upload({
          Bucket: s3Option.params.Bucket,
          Body: data,
          Key: `${bucketPath}/${encodeURIComponent(filename)}`
        })
        .promise();
      this.logger.log(
        `Finished to upload to AWS S3 [key=${uploadResult.Key}, location=${
          uploadResult.Location
        }]. ${Lib.getTimespent(start)}`
      );
      return uploadResult;
    } catch (error) {
      this.logger.error(error.message, error.stack);
      throw new InternalServerErrorException(
        `Failed to upload to AWS S3 [bucketPath=${bucketPath}, filename=${filename}]`,
        error
      );
    }
  }

  /**
   * Copies a file within one S3 bucket
   *
   * @param sourceKey Key of the S3 file that should be copied
   * @param targetKey Key to where the S3 file should be copied
   * @return Promise that resolves once the copying is completed
   */
  async copyFile(sourceKey: string, targetKey: string): Promise<S3.CopyObjectOutput | AWSError> {
    const params: CopyObjectRequest = {
      Bucket: s3Option.params.Bucket,
      CopySource: encodeURI(`${s3Option.params.Bucket}/${sourceKey}`),
      Key: targetKey
    };

    try {
      const result = await this.s3.copyObject(params).promise();
      this.logger.log(`Finished to copy to file [sourceKey=${sourceKey}, targetKey=${targetKey}]`);
      return result;
    } catch (error) {
      this.logger.error(error.message, error.stack);
      throw new InternalServerErrorException(
        `Failed to copy file [sourceKey=${sourceKey}, targetKey=${targetKey}]`,
        error
      );
    }
  }

  async getFileUrl(key: string, bucketName?: string): Promise<string> {
    try {
      const expireInSecs = this.getS3SignedUrlConfigExpire();

      const ext = S3StorageHelper.getS3ResourceExtension(key);
      const signedUrlParams = {
        Bucket: bucketName || s3Option.params.Bucket,
        Key: key,
        Expires: expireInSecs,
        ResponseContentType: DOCUMENT_EXTENSION_MINETYPE[ext]
      };

      const signedUrl = this.s3.getSignedUrl('getObject', signedUrlParams);

      this.logger.log(`Finished to get file[key=${key}]`);
      return signedUrl;
    } catch (error) {
      this.logger.error(error.message, error.stack);
      throw new InternalServerErrorException(`Failed to get file[key=${key}]`, error);
    }
  }

  async getS3ResourceUrl(s3ResourceId: number): Promise<string> {
    // await this.clearS3UrlCacheIfNeeded();
    // const cacheKey = CacheHelper.buildCacheKey(CacheConstant.S3_RESOURCE_ID, `${s3ResourceId}`);
    // let s3ResourceUrl: string = await this.redisCacheService.getCache<string>(cacheKey);
    // if (!s3ResourceUrl) {
    const s3Resource = await this.findPlS3ResourceEntity(s3ResourceId);
    const s3ResourceUrl = await this.getFileUrl(s3Resource.objectKey);
    //   await this.cacheS3SignUrl(s3ResourceUrl, cacheKey);
    // }
    return s3ResourceUrl;
  }

  async getBatchS3ResourceUrl(s3ResourceIds: number[]): Promise<S3ResourceRo[]> {
    if (!s3ResourceIds?.length) {
      return [];
    }
    await this.clearS3UrlCacheIfNeeded();
    const s3ResourceROs: S3ResourceRo[] = [];
    const s3ResourceEntities = await this.plS3ResourceRepository.findByIds(s3ResourceIds);
    for (const s3Resource of s3ResourceEntities) {
      // const cacheKey = CacheHelper.buildCacheKey(CacheConstant.S3_RESOURCE_ID, `${s3Resource.id}`);
      // let s3ResourceUrl = await this.redisCacheService.getCache<string>(cacheKey);
      // if (!s3ResourceUrl) {
      const s3ResourceUrl = await this.getFileUrl(s3Resource.objectKey);
      //   await this.cacheS3SignUrl(s3ResourceUrl, cacheKey);
      // }
      s3ResourceROs.push({
        resourceId: s3Resource.id,
        url: s3ResourceUrl
      });
    }

    return s3ResourceROs;
  }

  async getResourceUrl(s3ResourceId: number): Promise<string> {
    const s3Resource = await this.findPlS3ResourceEntity(s3ResourceId);
    const apiUrl = ConfigManager.getAppApiUrl();
    return `${apiUrl}/storage/download/${s3Resource.id}`;
  }

  async deleteS3Resource(s3ResourceId: number): Promise<void> {
    const s3Resource = await this.findPlS3ResourceEntity(s3ResourceId);
    await this.deleteFile(s3Resource.objectKey, s3Resource.bucketName);
    await this.plS3ResourceRepository.remove(s3Resource);
    this.logger.log(`Finished to delete S3 resource [s3ResourceId=${s3ResourceId}]`);
  }

  async deleteFile(key: string, bucketName?: string): Promise<S3.DeleteObjectOutput> {
    const bucket = bucketName || s3Option.params.Bucket;
    try {
      const param: S3.DeleteObjectRequest = {
        Bucket: bucket,
        Key: key
      };
      const result = await this.s3.deleteObject(param).promise();
      this.logger.log(`Finished to delete file[key=${key}, bucket=${bucket}]`);
      return result;
    } catch (error) {
      this.logger.error(error.message, error.stack);
      throw new InternalServerErrorException(`Failed to delete file[key=${key}, bucket=${bucket}]`, error);
    }
  }

  async deleteFileQuietly(key: string, bucketName?: string): Promise<void> {
    try {
      await this.deleteFile(key, bucketName);
    } catch (error) {
      this.logger.warn(`Failed to delete file[key=${key}, bucket=${bucketName}]`);
    }
  }

  async moveFile(sourceKey: string, targetKey: string, queryRunner?: QueryRunner): Promise<PlS3ResourceEntity> {
    // 1. Copy source to target location
    let plS3ResourceEntity: PlS3ResourceEntity;
    try {
      await this.copyFile(sourceKey, targetKey);
      plS3ResourceEntity = new PlS3ResourceEntity();
      plS3ResourceEntity.bucketName = s3Option.params.Bucket;
      plS3ResourceEntity.objectKey = targetKey;
      if (queryRunner) {
        plS3ResourceEntity = await queryRunner.manager.save(PlS3ResourceEntity, plS3ResourceEntity);
      } else {
        plS3ResourceEntity = await this.plS3ResourceRepository.save(plS3ResourceEntity);
      }
    } catch (error) {
      this.logger.error(error.message, error.stack);
      throw new InternalServerErrorException(
        `Failed to move file[sourceKey=${sourceKey}, targetKey=${targetKey}]`,
        error
      );
    }
    // 2. Delete source file if copy successful
    try {
      await this.deleteFile(sourceKey);
    } catch (error) {
      this.logger.error(error.message, error.stack);
    }
    this.logger.log(`Finished to move file[sourceKey=${sourceKey}, targetKey=${targetKey}]`);
    return plS3ResourceEntity;
  }

  async downloadFile(s3ResourceId: number): Promise<{ data: S3.Body; fileName: string; ext: DocumentExtension }> {
    const s3Resource = await this.findPlS3ResourceEntity(s3ResourceId);
    return await this.downloadS3ObjectKey(s3Resource.objectKey, s3Resource.bucketName);
  }

  async getFileMetadata(key: string): Promise<S3.HeadObjectOutput> {
    try {
      const metadata = await this.s3
        .headObject({
          Bucket: s3Option.params.Bucket,
          Key: key
        })
        .promise();
      return metadata;
    } catch (error) {
      if (error.name === 'NotFound') {
        throw new NotFoundException(`Could not found file [key=${key}]`);
      }
      throw new InternalServerErrorException(`Failed to get file metadata [key=${key}]`, error);
    }
  }

  @OnEvent(EventConstant.DELETE_S3_RESOURCE)
  async handleDeleteS3ResouceEvent(s3ResourceId: number): Promise<void> {
    try {
      await this.deleteS3Resource(s3ResourceId);
      this.logger.debug(`Finished delete S3 resource[s3ResourceId=${s3ResourceId}]`);
    } catch (error) {
      this.logger.error(`Failed to delete S3 resource [s3ResourceId=${s3ResourceId}]`, error.stack ?? error.message);
    }
  }

  async deleteMultipleS3Resouce(plS3ResourceIds: number[]): Promise<void> {
    if (!plS3ResourceIds?.length) {
      return;
    }
    const plS3ResourceEntities = await this.plS3ResourceRepository.findByIds(plS3ResourceIds);
    const mapBucketNameToObjects = new Map<string, { Key: string }[]>();
    for (const plS3ResourceEntity of plS3ResourceEntities) {
      if (!plS3ResourceEntity.objectKey || !plS3ResourceEntity.bucketName) {
        continue;
      }
      let objects = mapBucketNameToObjects.get(plS3ResourceEntity.bucketName);
      if (!objects) {
        objects = [];
        mapBucketNameToObjects.set(plS3ResourceEntity.bucketName, objects);
      }
      objects.push({ Key: plS3ResourceEntity.objectKey });
    }
    for (const [bucketName, objects] of mapBucketNameToObjects.entries()) {
      const params = {
        Bucket: bucketName,
        Delete: {
          // required
          Objects: objects
        }
      };
      try {
        await this.s3.deleteObjects(params).promise();
      } catch (error) {
        this.logger.error(
          `Failed to delete file[key=${objects}, bucket=${bucketName}]. ${error.stack || error.message}`
        );
      }
    }
    try {
      await this.plS3ResourceRepository.remove(plS3ResourceEntities);
    } catch (error) {
      this.logger.error(
        `Failed to delete s3 resources [plS3ResourceIds=${plS3ResourceIds.join(',')}]. ${error.stack || error.message}`
      );
    }
  }

  @OnEvent(EventConstant.DELETE_MULTI_S3_RESOURCES)
  async handleDeleteMultiS3ResoucesEvent(plS3ResourceIds: number[]): Promise<void> {
    try {
      await this.deleteMultipleS3Resouce(plS3ResourceIds);
      this.logger.debug(`Finished delete multiple S3 resource[plS3ResourceIds=${plS3ResourceIds}]`);
    } catch (error) {
      this.logger.error(
        `Failed to delete multiple S3 resource [s3ResourceIds=${plS3ResourceIds}]`,
        error.stack ?? error.message
      );
    }
  }

  async downloadS3ObjectKey(
    key: string,
    bucketName?: string
  ): Promise<{ data: S3.Body; fileName: string; ext: DocumentExtension }> {
    const { Body } = await this.s3
      .getObject({
        Bucket: bucketName || s3Option.params.Bucket,
        Key: key
      })
      .promise();

    const fileName = path.basename(key);
    const ext = S3StorageHelper.getS3ResourceExtension(key);

    return { data: Body, fileName, ext };
  }

  private async findPlS3ResourceEntity(s3ResourceId: number): Promise<PlS3ResourceEntity> {
    const s3Resource = await this.plS3ResourceRepository.findOneBy({
      id: s3ResourceId
    });
    if (!s3Resource) {
      throw ApiErrorException.s3ResourceNotFoundException(s3ResourceId);
    }
    return s3Resource;
  }

  private getS3SignedUrlConfigExpire(): number {
    return parseInt(process.env.SIGNED_URL_EXPIRE_SECONDS) || config.get('aws.s3').signedUrlExpireSeconds;
  }

  private async cacheS3SignUrl(s3ResourceUrl: string, cacheKey: string): Promise<void> {
    const configExpireInSecs = this.getS3SignedUrlConfigExpire();
    const expireInSecs = configExpireInSecs - 60; // less than S3 signed Url Expire 60 seconds is for cache
    await this.redisCacheService.putCache<string>(cacheKey, s3ResourceUrl, expireInSecs > 0 ? expireInSecs * 1000 : 0);
  }

  async unzip(
    sourceZipKey: string,
    targetPath: string,
    deleteSourceOnComplete: boolean,
    bucketName?: string
  ): Promise<S3UploadResult[]> {
    bucketName = bucketName ? bucketName : s3Option.params.Bucket;
    const { data } = await this.downloadS3ObjectKey(sourceZipKey, bucketName);

    const tempDir = `${ConfigManager.getTempDir()}${path.sep}${uuid()}`;
    try {
      fs.mkdirSync(tempDir, { recursive: true });
      await ZipUtil.unzip(data as Buffer, tempDir);
      const subFilePaths: string[] = await FileUtil.getFilesInFolder(tempDir);
      const s3UploadResults: S3UploadResult[] = [];
      for (const subFilePath of subFilePaths) {
        const fileName: string = FileUtil.getBasename(subFilePath);
        const subFileContent: Buffer = fs.readFileSync(subFilePath);
        const targetKey = `${targetPath}/${fileName}`;
        const result: ManagedUpload.SendData = await this.uploadFileBuffer(
          subFileContent,
          targetKey,
          `${FileUtil.getBasename(subFilePath)}`
        );
        s3UploadResults.push({
          bucketName: bucketName,
          origFilename: fileName,
          key: result.Key
        });
      }
      if (deleteSourceOnComplete) {
        await this.deleteFile(sourceZipKey);
      }
      return s3UploadResults;
    } finally {
      FileUtil.deleteFileOrDir(tempDir);
    }
  }

  private async clearS3UrlCacheIfNeeded(): Promise<void> {
    try {
      const now = Date.now();
      if (
        this.accessTokenExpiration &&
        this.accessTokenLastUpdated &&
        this.accessTokenExpiration.getTime() > now &&
        this.accessTokenLastUpdated.getTime() <= now
      ) {
        // Token is still valid, no need to clear cache
        this.logger.debug(
          `Token is still valid, no need to clear cache[lastUpdated=${DateUtil.format(this.accessTokenLastUpdated)}, expiration=${DateUtil.format(this.accessTokenExpiration)}]`
        );
        return;
      }
      // clear cache urls
      await this.redisCacheService.clearCacheByPrefix(CacheConstant.S3_RESOURCE_ID);
      this.logger.debug('Cleared cache S3 urls due to expired IAM role access token');
      // Refresh IAM role access token
      const iamRoleResponse = await axios.get<string>(FixedValueConstant.EC2_INSTANCE_METADATA_URL);
      if (iamRoleResponse.status == 200) {
        const credentialsResponse = await axios.get<Record<string, string>>(
          `${FixedValueConstant.EC2_INSTANCE_METADATA_URL}${iamRoleResponse.data}`
        );
        if (credentialsResponse.status == 200) {
          const credentials = credentialsResponse.data;
          this.accessTokenExpiration = DateUtil.subtract(new Date(credentials.Expiration), 15, 'minutes');
          this.accessTokenLastUpdated = new Date(credentials.LastUpdated);
        }
      }
      this.logger.debug(
        `Refreshed IAM role access token[lastUpdated=${DateUtil.format(this.accessTokenLastUpdated)}, expiration=${DateUtil.format(this.accessTokenExpiration)}]`
      );
    } catch (error) {
      this.logger.error(`Failed to clear S3 URL cache. ${error.message}`);
    }
  }
}
