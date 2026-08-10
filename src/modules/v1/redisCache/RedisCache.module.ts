/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { CacheModule, CacheStore } from '@nestjs/cache-manager';
import { Module, Global } from '@nestjs/common';
import * as redisStore from 'cache-manager-redis-store';

import { RedisCacheController } from './RedisCache.controller';
import { RedisCacheService } from './RedisCache.service';
import { redisOptions } from '~config/redisConfig';

@Global()
@Module({
  imports: [
    CacheModule.register({
      useFactory: async () => ({
        store: redisStore as unknown as CacheStore,
        ...redisOptions
      })
    })
  ],
  providers: [RedisCacheService],
  exports: [CacheModule, RedisCacheService],
  controllers: [RedisCacheController]
})
export class RedisCacheModule {}
