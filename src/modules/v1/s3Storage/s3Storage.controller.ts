/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Res,
  UploadedFiles,
  UseGuards
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { v4 as uuid } from 'uuid';

import { ResourceDto, GetFileUrlDto, S3ResourceDto } from './dto';
import { UploadFileResultRo, ResourceUrlRo, SignedUrlRo } from './ro';
import { S3StorageService } from './s3Storage.service';
import { BaseController } from '~common/controllers';
import { ApiFiles } from '~common/decorators/ApiFiles.decorator';
import { ApiSingleResponse } from '~common/decorators/ApiSingleResponse.decorator';
import { DocumentExtension, DOCUMENT_EXTENSION_MINETYPE } from '~common/enums';
import { ParseFilePipe } from '~common/pipes/ParseFile.pipe';
import { CoreApiResponse } from '~common/responses/CoreApiResponse';
import { GenericApiResponse } from '~common/responses/GenericApiResponse';
import { ConfigManager } from '~config/ConfigManager';

@Controller({ path: 'storage', version: '1' })
@ApiTags('v1/storage')
export class S3StorageController extends BaseController {
  constructor(private readonly s3StorageService: S3StorageService) {
    super();
  }

  @Post('preupload')
  @ApiFiles({ fieldName: 'files', required: true })
  @ApiSingleResponse({ dataRo: [UploadFileResultRo] })
  async uploadFile(
    @UploadedFiles(ParseFilePipe) files: Express.Multer.File[]
  ): Promise<CoreApiResponse<UploadFileResultRo[]>> {
    const results = await this.s3StorageService.uploadFiles(files, ConfigManager.getS3TempFolder());
    return CoreApiResponse.success(results);
  }

  @Post('getResourceUrl')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiSingleResponse({ dataRo: ResourceUrlRo })
  async getResourceUrl(@Body() { resourceId }: ResourceDto): Promise<CoreApiResponse<ResourceUrlRo>> {
    const url = await this.s3StorageService.getResourceUrl(resourceId);
    return CoreApiResponse.success({ url });
  }

  @Get('download/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  async download(@Param('id', new ParseIntPipe()) s3ResourceId: number, @Res() res: Response): Promise<void> {
    const { data, fileName, ext } = await this.s3StorageService.downloadFile(s3ResourceId);
    this.setDownloadHeaders(res, fileName, ext);
    res.send(data);
  }

  @Post('getFileUrl')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiSingleResponse({ dataRo: SignedUrlRo })
  async getFileUrl(@Body() { key }: GetFileUrlDto): Promise<CoreApiResponse<SignedUrlRo>> {
    const signedUrl = await this.s3StorageService.getFileUrl(key);
    return CoreApiResponse.success({ signedUrl });
  }

  @Post('getS3ResourceUrl')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiSingleResponse({ dataRo: SignedUrlRo })
  async getS3ResourceUrl(@Body() { s3ResourceId }: S3ResourceDto): Promise<CoreApiResponse<SignedUrlRo>> {
    const signedUrl = await this.s3StorageService.getS3ResourceUrl(s3ResourceId);
    return CoreApiResponse.success({ signedUrl });
  }

  @Post('downloadFile')
  async downloadFile(@Body() { s3ResourceId }: S3ResourceDto, @Res() res: Response): Promise<void> {
    const { data, fileName, ext } = await this.s3StorageService.downloadFile(s3ResourceId);
    this.setDownloadHeaders(res, fileName, ext);
    res.send(data);
  }

  // TODO: test api
  @Post('moveFile')
  @ApiResponse({ status: HttpStatus.OK, type: GenericApiResponse })
  async saveUploadFiles(@Body() { uploadKeys }: { uploadKeys: string[] }): Promise<CoreApiResponse<void>> {
    const targetKey = `platform/document/${uuid()}`;
    await this.s3StorageService.moveFile(uploadKeys[0], targetKey);
    return CoreApiResponse.success();
  }

  private setDownloadHeaders(res: Response, fileName: string, ext: DocumentExtension): void {
    res.setHeader('Content-disposition', 'attachment; filename=' + fileName);
    const minetype = DOCUMENT_EXTENSION_MINETYPE[ext];
    res.setHeader('content-type', minetype);
  }
}
