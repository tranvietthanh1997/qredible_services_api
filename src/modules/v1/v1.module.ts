/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Module } from '@nestjs/common';

import { AppStackModule } from './appStack/AppStack.module';
import { AuthModule } from './auth/Auth.module';
import { FeatureModule } from './feature/Feature.module';
import { GeneralModule } from './general/general.module';
import { PlanModule } from './plan/Plan.module';
import { RedisCacheModule } from './redisCache/RedisCache.module';
import { S3StorageModule } from './s3Storage/s3Storage.module';
import { SourceModule } from './source/Source.module';
import { UserModule } from './user/User.module';

@Module({
  imports: [
    AuthModule,
    UserModule,
    RedisCacheModule,
    S3StorageModule,
    FeatureModule,
    SourceModule,
    PlanModule,
    GeneralModule,
    AppStackModule
  ]
})
export class V1Module {}
