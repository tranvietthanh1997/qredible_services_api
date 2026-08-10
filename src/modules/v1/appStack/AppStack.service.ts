/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { AppStackSettingUpdateDto, QueryAppStackSettingDto } from './dto';
import { AppStackSettingDetailRo } from './ro';
import { GetAppStackSettingsRo } from './ro/GetAppStackSettings.ro';
import { AppStackSettingEntity } from '~common/entities/AppStackSetting.entity';
import { ApiErrorException } from '~common/exceptions';
import { DatabaseUtils } from '~common/helpers';
import { AppStackSettingRepository } from '~common/repositories/AppStackSetting.repository';
import { BaseService } from '~common/services';

@Injectable()
export class AppStackService extends BaseService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @InjectRepository(AppStackSettingRepository)
    private readonly appStackRepository: AppStackSettingRepository
  ) {
    super();
  }

  async getAppStackSettings(dto: QueryAppStackSettingDto): Promise<GetAppStackSettingsRo> {
    const appStackSettingEntities = await this.appStackRepository.findManyBySystemRegionAndEnv(
      dto.system,
      dto.region,
      dto.env
    );
    if (!appStackSettingEntities) {
      throw ApiErrorException.appStackSettingNotFoundException(dto.system, dto.region, dto.env);
    }
    const items: AppStackSettingDetailRo[] = [];
    for (const appStackSettingEntity of appStackSettingEntities) {
      const appStackSettingRo: AppStackSettingDetailRo = {
        system: appStackSettingEntity.system,
        region: appStackSettingEntity.region,
        env: appStackSettingEntity.env,
        settings: appStackSettingEntity.setting.settings
      };
      items.push(appStackSettingRo);
    }

    return {
      items
    };
  }

  async updateAppStackSetting(dto: AppStackSettingUpdateDto): Promise<boolean> {
    return await DatabaseUtils.performTransactionalOperation(this.dataSource, async (queryRunner) => {
      const appStackSettingEntity = await this.appStackRepository.findOneBySystemRegionAndEnv(
        dto.system,
        dto.region,
        dto.env,
        queryRunner
      );
      if (!appStackSettingEntity) {
        throw ApiErrorException.appStackSettingNotFoundException(dto.system, dto.region, dto.env);
      }
      const settingItemRos = appStackSettingEntity.setting.settings;
      const settingItemRo = settingItemRos.find((item) => item.role == dto.role);
      if (!settingItemRo) {
        throw ApiErrorException.appStackSettingRoleNotFoundException(dto.role);
      }
      settingItemRo.urls = settingItemRo.urls.map((url) => {
        if (url.type === dto.url.type) {
          url.destination = dto.url.destination;
          url.description = dto.url.description;
        }
        return url;
      });

      await queryRunner.manager.save(AppStackSettingEntity, appStackSettingEntity);

      return true;
    });
  }
}
