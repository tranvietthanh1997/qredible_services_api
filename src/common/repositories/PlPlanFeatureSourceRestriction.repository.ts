/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlPlanFeatureSourceRestrictionEntity } from '~common/entities/PlPlanFeatureSourceRestriction.entity';

@CustomRepository(PlPlanFeatureSourceRestrictionEntity)
export class PlPlanFeatureSourceRestrictionRepository extends BaseRepository<PlPlanFeatureSourceRestrictionEntity> {
  async findWithPlanByIds(
    plPlanFeatureSourceRestrictionIds: number[]
  ): Promise<PlPlanFeatureSourceRestrictionEntity[]> {
    return await this.createQueryBuilder('plPlanFeatureSourceRestriction')
      .leftJoinAndSelect('plPlanFeatureSourceRestriction.plPlanFeatureRestriction', 'plPlanFeatureRestriction')
      .leftJoinAndSelect('plPlanFeatureRestriction.plPlanFeature', 'plPlanFeature')
      .leftJoinAndSelect('plPlanFeature.plPlan', 'plPlan')
      .where('plPlanFeatureSourceRestriction.id IN (:plPlanFeatureSourceRestrictionIds)', {
        plPlanFeatureSourceRestrictionIds: plPlanFeatureSourceRestrictionIds
      })
      .getMany();
  }
}
