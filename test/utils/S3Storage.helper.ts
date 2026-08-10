/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { AppFactory } from '@test/factories/app';
import * as request from 'supertest';

export class S3StorageHelper {
  static async preUpload(appFactory: AppFactory, fieldName: string, filePath: string): Promise<request.Response> {
    const preUploadResponse = await request(appFactory.instance.getHttpServer())
      .post('/storage/preupload')
      .attach(fieldName, filePath);
    return preUploadResponse;
  }
}
