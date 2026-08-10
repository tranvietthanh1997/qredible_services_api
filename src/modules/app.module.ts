/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as IORedis from 'ioredis';
import { WinstonModule } from 'nest-winston';
import { ThrottlerStorageRedisService } from 'nestjs-throttler-storage-redis';
import * as winston from 'winston';
import * as DailyRotateFile from 'winston-daily-rotate-file';

import { MainController } from './app.controller';
import { RedisModule } from './v1/redis/redis.module';
import { V1Module } from './v1/v1.module';
import { ControllerExceptionFilter } from '~common/filters/ControllerException.filter';
import { formatLogger } from '~common/logger/formatLogger';
import { ConfigManager } from '~config/ConfigManager';
import * as loggerConfiguration from '~config/loggerConfig';
import * as ormConfig from '~config/ormConfig';
import { redisOptions } from '~config/redisConfig';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ormConfig
    }),
    RedisModule,
    BullModule.forRoot({
      redis: redisOptions,
      defaultJobOptions: ConfigManager.getDefaultQueueJobOptions()
    }),
    ThrottlerModule.forRootAsync({
      imports: [RedisModule],
      inject: ['REDIS_CLIENT'],
      useFactory: async (redis: IORedis.Redis) => [
        {
          ttl: 60,
          limit: 10,
          storage: new ThrottlerStorageRedisService(redis)
        }
      ]
    }),
    WinstonModule.forRoot({
      handleExceptions: true,
      format: winston.format.combine(
        winston.format.errors({ stack: true }),
        winston.format.timestamp({ format: 'MM-DD-YYYY hh:mm:ss.SSS' }),
        winston.format.printf(formatLogger)
      ),
      transports: [
        new winston.transports.Console({
          handleExceptions: true,
          format: winston.format.combine(
            winston.format.errors({ stack: true }),
            winston.format.timestamp(),
            winston.format.ms(),
            winston.format.printf(formatLogger)
          ),
          level: loggerConfiguration.logLevel
        }),
        new DailyRotateFile({
          level: loggerConfiguration.logLevel,
          filename: `${loggerConfiguration.logDir}/${loggerConfiguration.logFileName}_%DATE%.log`,
          datePattern: 'YYYY-MM-DD'
        })
      ]
    }),
    EventEmitterModule.forRoot(),
    V1Module
  ],
  controllers: [MainController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    },
    {
      provide: APP_FILTER,
      useClass: ControllerExceptionFilter
    }
  ]
})
export class AppModule {}
