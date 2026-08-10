/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Module } from '@nestjs/common';

import { SourceController } from './Source.controller';
import { SourceService } from './Source.service';
import { S3StorageModule } from '../s3Storage/s3Storage.module';
import { TypeOrmExModule } from '../typeOrmEx/TypeOrmEx.module';
import { PlFeatureNewRepository } from '~common/repositories/PlFeatureNew.repository';
import { PlFeatureSourceRepository } from '~common/repositories/PlFeatureSource.repository';
import { PlNavigationItemRepository } from '~common/repositories/PlNavigationItem.repository';
import { PlSourceRepository } from '~common/repositories/PlSource.repository';
import { PlSourceNavigationItemRepository } from '~common/repositories/PlSourceNavigationItem.repository';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      PlSourceRepository,
      PlNavigationItemRepository,
      PlSourceNavigationItemRepository,
      PlFeatureNewRepository,
      PlFeatureSourceRepository
    ]),
    S3StorageModule
  ],
  controllers: [SourceController],
  providers: [SourceService],
  exports: [SourceService]
})
export class SourceModule {}
