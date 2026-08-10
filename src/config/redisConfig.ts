/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import * as config from 'config';
import * as IORedis from 'ioredis';

const redisConfig = config.get('redis');

export const redisOptions: IORedis.RedisOptions = {
  keyPrefix: redisConfig.keyPrefix,
  host: redisConfig.host,
  port: redisConfig.port,
  password: redisConfig.password,
  retryStrategy(times: number) {
    return Math.min(times * 50, 2000);
  },
  reconnectOnError(error: Error): boolean {
    console.error(error);
    return true;
  }
};

const middlewareRedisConfig = config.get('middleware.redis');

export const middlewareRedisOptions: IORedis.RedisOptions = {
  keyPrefix: middlewareRedisConfig.keyPrefix,
  host: middlewareRedisConfig.host,
  port: middlewareRedisConfig.port,
  password: middlewareRedisConfig.password,
  retryStrategy(times: number) {
    return Math.min(times * 50, 2000);
  },
  reconnectOnError(error: Error): boolean {
    console.error(`MiddlewareRedis: ${error}`);
    return true;
  }
};
