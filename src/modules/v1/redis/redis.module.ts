import { Module } from '@nestjs/common';
import Redis, { RedisOptions } from 'ioredis';

import { redisOptions } from '~config/redisConfig';

@Module({
  providers: [
    {
      provide: 'REDIS_OPTIONS',
      useValue: redisOptions
    },
    {
      inject: ['REDIS_OPTIONS'],
      provide: 'REDIS_CLIENT',
      useFactory: async (options: RedisOptions) => {
        const redisClient = new Redis(options);

        return redisClient;
      }
    }
  ],
  exports: ['REDIS_CLIENT', 'REDIS_OPTIONS']
})
export class RedisModule {}
