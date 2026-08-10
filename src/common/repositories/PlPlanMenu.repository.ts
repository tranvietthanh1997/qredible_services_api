/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { SelectQueryBuilder } from 'typeorm';

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlPlanMenuEntity } from '~common/entities/PlPlanMenu.entity';
import { ApiErrorException } from '~common/exceptions';

@CustomRepository(PlPlanMenuEntity)
export class PlPlanMenuRepository extends BaseRepository<PlPlanMenuEntity> {
  async findOneByIdOrThrow(plPlanMenuId: number): Promise<PlPlanMenuEntity> {
    const planMenu = await this.findOneBy({ id: plPlanMenuId });
    if (!planMenu) {
      throw ApiErrorException.planMenuNotFoundException(plPlanMenuId);
    }

    return planMenu;
  }

  async findPlanMenuByIds(plPlanMenuIds: number[]): Promise<PlPlanMenuEntity[]> {
    if (!plPlanMenuIds?.length) {
      return [];
    }
    const queryBuilder: SelectQueryBuilder<PlPlanMenuEntity> = this.createQueryBuilder('plPlanMenu').where(
      'plPlanMenu.id IN (:plPlanMenuIds)',
      { plPlanMenuIds }
    );
    return await queryBuilder.getMany();
  }
}
