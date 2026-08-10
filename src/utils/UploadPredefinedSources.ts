/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import * as config from 'config';
import * as csv from 'fast-csv';
import * as fs from 'fs';
import { DataSource, In } from 'typeorm';

import { PlS3ResourceEntity } from '~common/entities/PlS3Resource.entity';
import { PlSourceEntity } from '~common/entities/PlSource.entity';
import { SourceStatus } from '~common/enums';
import { DatabaseUtils, FileUtil } from '~common/helpers';
import * as s3Option from '~config/s3Config';

const dbConfig = config.get('db');

const s3Client = new S3Client({ region: s3Option.region });
const AppDataSource = new DataSource({
  type: dbConfig.type,
  host: dbConfig.host,
  port: dbConfig.port,
  username: dbConfig.username,
  password: dbConfig.password,
  database: dbConfig.database,
  synchronize: false,
  logging: true,
  entities: [__dirname + '/../**/*.entity.{js,ts}']
});
const S3_BASE_PATH = 'q-configurator/predefined-sources/';

const processCreateSources = async (csvPath: string, screenshotsDirPath: string): Promise<void> => {
  const rows = await readCsvFile(csvPath);
  for (const row of rows) {
    const attachedFileName = row['Attachments'];
    const screenshotPath = `${screenshotsDirPath}/${attachedFileName}`;
    const screenshotExists = fs.existsSync(screenshotPath);
    if (!screenshotExists) {
      console.error(`Screenshot file not found: ${screenshotPath}`);
      continue;
    }
    const fileName = `${row['ID']}.${FileUtil.getFileExtension(attachedFileName)}`;
    const key = S3_BASE_PATH + fileName;
    const isKeyExisted = await isS3KeyExisted(key);
    if (isKeyExisted) {
      console.log(`S3 key already exists. Ignored upload ${key}`);
    } else {
      const command = new PutObjectCommand({
        Bucket: s3Option.params.Bucket,
        Key: key,
        Body: fs.readFileSync(screenshotPath)
      });
      try {
        const response = await s3Client.send(command);
        console.log(`Uploaded screenshot to S3 [key=${key}, response=${response}]`);
      } catch (err) {
        console.error(`Error uploading screenshot to S3 [key=${key}]`);
        console.error(err);
        continue;
      }
    }
    row['s3Key'] = key;
    row['fileName'] = fileName;
  }

  const dataSource = await AppDataSource.initialize();
  await DatabaseUtils.performTransactionalOperation(dataSource, async (queryRunner) => {
    const rowIds = rows.map((row) => row['ID']);
    const rowS3Keys = rows.map((row) => row['s3Key']);
    const existingS3Resources = await queryRunner.manager.find(PlS3ResourceEntity, {
      where: { objectKey: In(rowS3Keys) }
    });
    const existingSources = await queryRunner.manager.find(PlSourceEntity, {
      where: { elementIdentity: In(rowIds) }
    });
    const mapRowIdToS3ResourceId = new Map<string, number>();
    const upsertingSources: PlSourceEntity[] = [];
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      let existingS3Resource = existingS3Resources.find((resource) => resource.objectKey === row['s3Key']);
      if (!existingS3Resource) {
        existingS3Resource = new PlS3ResourceEntity();
      }
      existingS3Resource.bucketName = s3Option.params.Bucket;
      existingS3Resource.objectKey = row['s3Key'];
      existingS3Resource.objectName = row['fileName'];
      existingS3Resource = await queryRunner.manager.save(PlS3ResourceEntity, existingS3Resource);
      mapRowIdToS3ResourceId.set(row['ID'], existingS3Resource.id);
    }

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowId = row['ID'];
      let existingSource = existingSources.find((source) => source.elementIdentity === rowId);
      if (!existingSource) {
        existingSource = new PlSourceEntity();
      }
      const screenshotS3ResourceId = mapRowIdToS3ResourceId.get(rowId);
      existingSource.title = row['Feature Name'];
      existingSource.description = row['Description'];
      existingSource.plScreenshotS3ResourceId = screenshotS3ResourceId;
      existingSource.status = SourceStatus.ACTIVE;
      existingSource.elementIdentity = rowId;
      upsertingSources.push(existingSource);
    }

    await queryRunner.manager.save(PlSourceEntity, upsertingSources);
  });
};

const readCsvFile = (filePath: string): Promise<object[]> => {
  return new Promise((resolve, reject) => {
    const objectList = [];
    const stream = fs.createReadStream(filePath);

    csv
      .parseStream(stream, { headers: true })
      .on('error', (error) => {
        reject(error);
      })
      .on('data', (row) => {
        objectList.push(row);
      })
      .on('end', (rowCount) => {
        console.log(`Found ${rowCount} rows.`);
        resolve(objectList);
      });
  });
};

const isS3KeyExisted = async (key: string): Promise<boolean> => {
  try {
    const headCommand = new HeadObjectCommand({
      Bucket: s3Option.params.Bucket,
      Key: key
    });
    const response = await s3Client.send(headCommand);
    const exists = response.$metadata.httpStatusCode === 200;
    return exists;
  } catch (error) {
    if (error.$metadata?.httpStatusCode === 404) {
      return false;
    }
    console.error(`Error checking S3 key [key=${key}, error=${error}]`);
    return false;
  }
};

/**
 * Steps to add new predefined sources:
 * 1. Add the new sources to the CSV file.
 * 2. Add the screenshots to the screenshots directory.
 * 3. Upload these files to the server at this path: "/mnt/efs/QConfig_Sources".
 * 4. Run the command: `yarn upload-predefined-sources`.
 */
const csvFilePath = '/mnt/efs/QConfig_Sources/Starter Plan.csv';
const screenshotsDirPath = '/mnt/efs/QConfig_Sources/screenshots';
processCreateSources(csvFilePath, screenshotsDirPath)
  .then(() => {
    console.log('DONE!');
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
