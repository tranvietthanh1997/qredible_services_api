/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { DataSource, QueryRunner } from 'typeorm';

type ExceptionHandler = (error: Error) => void;

export class DatabaseUtils {
  static async performTransactionalOperation<T>(
    dataSource: DataSource,
    transactionalOperation: (queryRunner: QueryRunner) => Promise<T>,
    parentQueryRunner?: QueryRunner,
    exceptionHandler?: ExceptionHandler
  ): Promise<T> {
    let queryRunner: QueryRunner = null;
    if (parentQueryRunner) {
      queryRunner = parentQueryRunner;
    } else {
      queryRunner = dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
    }

    try {
      // Perform the CRUD operations or any other operations using the queryRunner
      const result = await transactionalOperation(queryRunner);

      if (!parentQueryRunner) {
        await queryRunner.commitTransaction();
      }
      return result;
    } catch (error) {
      if (!parentQueryRunner) {
        await queryRunner.rollbackTransaction();
      }
      if (exceptionHandler) {
        exceptionHandler(error);
      } else {
        throw error;
      }
    } finally {
      if (!parentQueryRunner) {
        await queryRunner.release();
      }
    }
  }
}
