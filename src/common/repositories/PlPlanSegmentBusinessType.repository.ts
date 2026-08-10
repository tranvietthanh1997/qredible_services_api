/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlPlanSegmentBusinessTypeEntity } from '~common/entities/PlPlanSegmentBusinessType.entity';

@CustomRepository(PlPlanSegmentBusinessTypeEntity)
export class PlPlanSegmentBusinessTypeRepository extends BaseRepository<PlPlanSegmentBusinessTypeEntity> {
  async findWithSegmentBusinessTypeByPlanId(plPlanId: number): Promise<PlPlanSegmentBusinessTypeEntity[]> {
    const planSegmentBusinessTypes = await this.createQueryBuilder('plPlanSegmentBusinessType')
      .leftJoinAndSelect('plPlanSegmentBusinessType.plSegmentBusinessType', 'plSegmentBusinessType')
      .where('plPlanSegmentBusinessType.plPlanId = :plPlanId', { plPlanId })
      .getMany();

    return planSegmentBusinessTypes;
  }
}
