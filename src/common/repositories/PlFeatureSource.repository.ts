/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlFeatureSourceEntity } from '~common/entities/PlFeatureSource.entity';

@CustomRepository(PlFeatureSourceEntity)
export class PlFeatureSourceRepository extends BaseRepository<PlFeatureSourceEntity> {
  async findOneByFeatureId(featureId: number): Promise<PlFeatureSourceEntity> {
    return await this.createQueryBuilder('plFeatureSource')
      .leftJoinAndSelect('plFeatureSource.plPlanFeatureSourceRestrictions', 'plPlanFeatureSourceRestrictions')
      .where('plFeatureSource.plFeatureId = :plFeatureId', { plFeatureId: featureId })
      .getOne();
  }

  async findManyByFeatureId(featureId: number): Promise<PlFeatureSourceEntity[]> {
    return await this.createQueryBuilder('plFeatureSource')
      .leftJoinAndSelect('plFeatureSource.plPlanFeatureSourceRestrictions', 'plPlanFeatureSourceRestrictions')
      .leftJoinAndSelect('plFeatureSource.plSource', 'plSource')
      .where('plFeatureSource.plFeatureId = :plFeatureId', { plFeatureId: featureId })
      .getMany();
  }

  async findBySourceId(plSourceId: number): Promise<PlFeatureSourceEntity[]> {
    return await this.createQueryBuilder('plFeatureSource')
      .where('plFeatureSource.plSourceId = :plSourceId', { plSourceId })
      .getMany();
  }
}
