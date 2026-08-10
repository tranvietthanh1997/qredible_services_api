/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { QueryRunner } from 'typeorm';

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { AppStackSettingEntity } from '~common/entities/AppStackSetting.entity';
import { System, Region, Environment } from '~common/enums';

@CustomRepository(AppStackSettingEntity)
export class AppStackSettingRepository extends BaseRepository<AppStackSettingEntity> {
  async findManyBySystemRegionAndEnv(
    system: System,
    region: Region,
    env: Environment,
    queryRunner?: QueryRunner
  ): Promise<AppStackSettingEntity[]> {
    const queryBuilder = this.createQueryBuilder('appStackSetting', queryRunner).where(
      'appStackSetting.region = :region',
      { region }
    );
    if (system) {
      queryBuilder.andWhere('appStackSetting.system = :system', { system });
    }
    if (env) {
      queryBuilder.andWhere('appStackSetting.env = :env', { env });
    }

    return await queryBuilder.getMany();
  }

  async findOneBySystemRegionAndEnv(
    system: System,
    region: Region,
    env: Environment,
    queryRunner?: QueryRunner
  ): Promise<AppStackSettingEntity> {
    return await this.createQueryBuilder('appStackSetting', queryRunner)
      .where('appStackSetting.system = :system', { system })
      .andWhere('appStackSetting.region = :region', { region })
      .andWhere('appStackSetting.env = :env', { env })
      .getOne();
  }
}
