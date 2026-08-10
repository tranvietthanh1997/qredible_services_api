/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as config from 'config';

import { TypeOrmLoggerContainer } from '~common/logger/TypeOrmLoggerContainer';

const dbConfig = config.get('db');
const ormConfig: TypeOrmModuleOptions = {
  type: dbConfig.type,
  host: dbConfig.host,
  port: dbConfig.port,
  username: dbConfig.username,
  password: dbConfig.password,
  database: dbConfig.database,
  entities: [__dirname + '/../**/*.entity.{js,ts}'],
  synchronize: dbConfig.synchronize,
  migrationsTransactionMode: 'each',
  migrations: [__dirname + '/../database/migrations/**/*{.ts,.js}'],
  migrationsTableName: '_typeorm_migrations',
  logger: new TypeOrmLoggerContainer(dbConfig.logging),
  bigNumberStrings: false,
  autoLoadEntities: true,
  invalidWhereValuesBehavior: {
    null: 'sql-null',
    undefined: 'ignore'
  }
};

export = ormConfig;
