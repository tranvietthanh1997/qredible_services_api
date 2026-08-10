/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Module } from '@nestjs/common';

import { S3StorageController } from './s3Storage.controller';
import { S3StorageService } from './s3Storage.service';
import { TypeOrmExModule } from '../typeOrmEx/TypeOrmEx.module';
import { PlS3ResourceRepository } from '~common/repositories/PlS3Resource.repository';

@Module({
  imports: [TypeOrmExModule.forCustomRepository([PlS3ResourceRepository])],
  providers: [S3StorageService],
  controllers: [S3StorageController],
  exports: [S3StorageService]
})
export class S3StorageModule {}
