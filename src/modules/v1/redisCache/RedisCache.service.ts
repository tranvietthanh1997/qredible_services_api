/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { Cache } from 'cache-manager';

import { CacheHelper } from './Cache.helper';
import { ClearCacheDto } from './dto/ClearCache.dto';
import { ApiErrorException } from '~common/exceptions';
import { BaseService } from '~common/services';

@Injectable()
export class RedisCacheService extends BaseService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {
    super();
  }

  async getAllDisplayedCaches(): Promise<string[]> {
    const baseCacheKey = CacheHelper.buildBaseCacheKey();
    const cacheKeys = await this.getAllRedisCache();
    const results: string[] = [];
    for (const key of cacheKeys) {
      results.push(key.replace(baseCacheKey, ''));
    }
    return results;
  }

  async clearCache(dto: ClearCacheDto): Promise<void> {
    const cacheKeys = await this.getAllRedisCache();
    if (!dto.cacheNames || !dto.cacheNames.length) {
      if (cacheKeys.length) {
        await this.cacheManager.store.mdel(...cacheKeys);
      }
      return;
    }
    const baseCacheKey = CacheHelper.buildBaseCacheKey();
    const rawCacheKeys: string[] = [];
    for (const cacheName of dto.cacheNames) {
      const rawCacheKey = `${baseCacheKey}${cacheName}`;
      if (!cacheKeys.includes(rawCacheKey)) {
        throw ApiErrorException.invalidParamException('Invalid cache name.', {
          cacheName
        });
      }
      rawCacheKeys.push(rawCacheKey);
    }
    await this.cacheManager.store.mdel(...rawCacheKeys);
  }

  async clearCacheByPrefix(prefix: string): Promise<void> {
    const cacheKeys = await this.getAllRedisCache();
    const baseCacheKey = CacheHelper.buildBaseCacheKey();
    const rawCacheKeys: string[] = [];
    for (const key of cacheKeys) {
      if (key.startsWith(`${baseCacheKey}${prefix}`)) {
        rawCacheKeys.push(key);
      }
    }
    if (rawCacheKeys.length) {
      await this.cacheManager.store.mdel(...rawCacheKeys);
    }
  }

  /**
   *
   * @param key
   * @param value
   * @param ttl in Milliseconds
   * @returns
   */
  async putCache<T>(key: string, value: T, ttl?: number): Promise<void> {
    const rawKey = `${CacheHelper.buildBaseCacheKey()}${key}`;
    return this.cacheManager.set(rawKey, value, ttl);
  }

  async getCache<T>(key: string): Promise<T> {
    const rawKey = `${CacheHelper.buildBaseCacheKey()}${key}`;
    return this.cacheManager.get<T>(rawKey);
  }

  async removeCache(key: string): Promise<void> {
    const rawKey = `${CacheHelper.buildBaseCacheKey()}${key}`;
    const existKeys: string[] = await this.cacheManager.store.keys(rawKey);
    if (existKeys.length) {
      await this.cacheManager.store.mdel(...existKeys);
      this.logger.log(`Removed cache keys=[${existKeys}]`);
    }
  }

  private async getAllRedisCache(): Promise<string[]> {
    const baseCacheKey = CacheHelper.buildBaseCacheKey();
    const cacheKeys: string[] = await this.cacheManager.store.keys(`${baseCacheKey}*`);
    return cacheKeys;
  }
}
