/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { In } from 'typeorm';

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlPlanFeatureNewEntity } from '~common/entities/PlPlanFeatureNew.entity';
import { Relation } from '~common/types';

@CustomRepository(PlPlanFeatureNewEntity)
export class PlPlanFeatureNewRepository extends BaseRepository<PlPlanFeatureNewEntity> {
  async findByPlanId(
    id: number,
    relations: Relation<PlPlanFeatureNewEntity, 1>[] = []
  ): Promise<PlPlanFeatureNewEntity[]> {
    return this.find({ where: { plPlanId: id }, relations });
  }

  async findByPlanIds(
    plPlanIds: number[],
    relations: Relation<PlPlanFeatureNewEntity, 1>[] = []
  ): Promise<PlPlanFeatureNewEntity[]> {
    if (!plPlanIds?.length) {
      return [];
    }
    return this.find({ where: { plPlanId: In(plPlanIds) }, relations });
  }

  async findOneWithSourceRestrictionByPlanId(plPlanId: number): Promise<PlPlanFeatureNewEntity[]> {
    const plPlanFeatureNews = await this.createQueryBuilder('plPlanFeatureNew')
      .leftJoinAndSelect('plPlanFeatureNew.plFeatureNew', 'plFeatureNew')
      .leftJoinAndSelect('plPlanFeatureNew.plPlanFeatureRestriction', 'plPlanFeatureRestriction')
      .leftJoinAndSelect('plPlanFeatureRestriction.plPlanFeatureSourceRestrictions', 'plPlanFeatureSourceRestrictions')
      .leftJoinAndSelect('plPlanFeatureSourceRestrictions.plFeatureSource', 'plFeatureSource')
      .where('plPlanFeatureNew.plPlanId = :plPlanId', { plPlanId })
      .getMany();

    return plPlanFeatureNews;
  }

  async findByFeatureIds(plFeatureNewsIds: number[]): Promise<PlPlanFeatureNewEntity[]> {
    if (!plFeatureNewsIds?.length) {
      return [];
    }
    const queryBuilder = this.createQueryBuilder('plPlanFeatureNew')
      .innerJoinAndSelect('plPlanFeatureNew.plPlan', 'plPlan')
      .where('plPlanFeatureNew.plFeatureId IN (:plFeatureNewsIds)', { plFeatureNewsIds: plFeatureNewsIds });
    return queryBuilder.getMany();
  }
}
