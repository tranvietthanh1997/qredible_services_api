/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Store } from 'cache-manager';
import { Cache } from 'cache-manager';

export interface RedisCache extends Cache {
  store: RedisStore;
}

interface RedisStore extends Store {
  name: 'redis';
  getClient: () => any;
  isCacheableValue: (value: any) => boolean;
}
