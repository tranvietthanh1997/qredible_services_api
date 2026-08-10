/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { redisOptions } from '~config/redisConfig';

export class CacheHelper {
  static buildCacheKey(name: string, value?: string): string {
    return `${name}_${value || null}`;
  }

  static buildBaseCacheKey(): string {
    return `${redisOptions.keyPrefix}:cache:`;
  }
}
