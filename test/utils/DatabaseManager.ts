/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import 'tsconfig-paths/register';
import * as config from 'config';
import * as mysql from 'mysql';
import * as path from 'path';
import { DataSource, DataSourceOptions, EntityTarget, Repository } from 'typeorm';
import { Builder, Loader, Parser, Resolver, fixturesIterator } from 'typeorm-fixtures-cli/dist';

const dbConfig = config.get('db');

export class DatabaseManager {
  private static instance: DatabaseManager;
  private dataSource: DataSource;

  static async getInstance(options?: Partial<DataSourceOptions>): Promise<DatabaseManager> {
    if (!this.instance) {
      this.instance = new DatabaseManager();
      this.instance.dataSource = await this.createDbConnection(options);
    }
    return this.instance;
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private constructor() {}

  private static async createDbConnection(options?: Partial<DataSourceOptions>): Promise<DataSource> {
    const connectionOptions = {
      type: dbConfig.type,
      host: dbConfig.host,
      port: dbConfig.port,
      username: dbConfig.username,
      password: dbConfig.password,
      database: dbConfig.database,
      entities: ['src/**/*.entity.{js,ts}'],
      synchronize: false,
      logging: false,
      bigNumberStrings: false,
      name: 'test'
    };
    const dataSource = new DataSource({
      ...connectionOptions,
      ...options
    });
    await dataSource.initialize();

    return dataSource;
  }

  async createTestDatabase(): Promise<void> {
    const databaseName = process.env.DB_DATABASE_NAME || dbConfig.database;
    const mysqlConnection = mysql.createConnection({
      host: process.env.DB_HOST || dbConfig.host,
      port: process.env.DB_PORT || dbConfig.port,
      user: process.env.DB_USERNAME || dbConfig.username,
      password: process.env.DB_PASSWORD || dbConfig.password
    });
    await new Promise((resolve, reject) => {
      mysqlConnection.query(`CREATE DATABASE IF NOT EXISTS ${databaseName}`, (err, result) => {
        if (err) {
          reject(err);
        } else {
          resolve(result);
        }
      });
    });
    mysqlConnection.destroy();
    console.log(`Test database ${databaseName} created successfully!`);
  }

  async cleanDatabase(): Promise<void> {
    await this.dataSource.synchronize();
    const tables = this.dataSource.entityMetadatas.map((entity) => `\`${entity.tableName}\``);

    await this.dataSource.query(`SET FOREIGN_KEY_CHECKS=0;`);
    for (const tableName of tables) {
      await this.dataSource.query(`TRUNCATE TABLE ${tableName};`);
    }
    // await Promise.all(
    //   tables.map(async (tableName) => {
    //     await connection.query(`TRUNCATE TABLE ${tableName};`);
    //   })
    // );
    await this.dataSource.query(`SET FOREIGN_KEY_CHECKS=1;`);
    console.log('Test database cleaned successfully!');
  }

  async seedTestDatabase(): Promise<void> {
    const fixturesPath = './test/setup/fixtures/seeds';
    await this.loadFixtures(fixturesPath);
    console.log('Test database seeded successfully!');
  }

  async loadFixtures(fixturesPath: string): Promise<void> {
    try {
      const loader = new Loader();
      loader.load(path.resolve(fixturesPath));
      const resolver = new Resolver();
      const fixtures = resolver.resolve(loader.fixtureConfigs);
      const builder = new Builder(this.dataSource, new Parser(), false);
      for (const fixture of fixturesIterator(fixtures)) {
        try {
          const entity = await builder.build(fixture);
          await this.dataSource.getRepository(fixture.entity).save(entity);
          console.log(`Loaded fixture for [entity=${fixture.entity}, name=${fixture.name}] successfully!`);
        } catch (error) {
          throw new Error(
            `Error loading fixture for [entity=${fixture.entity}, name=${fixture.name}]: ${error.message} ${error.stack}`
          );
        }
      }
    } catch (error) {
      throw new Error(`Error loading fixtures: ${error.message}`);
    }
  }

  getRepository<T>(entity: EntityTarget<T>): Repository<T> {
    return this.dataSource.getRepository(entity);
  }
}
