/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlSegmentBusinessTypeEntity } from '~common/entities/PlSegmentBusinessType.entity';

@CustomRepository(PlSegmentBusinessTypeEntity)
export class PlSegmentBusinessTypeRepository extends BaseRepository<PlSegmentBusinessTypeEntity> {
  async findBySegmentIdAndBusinessTypeIds(
    plSegmentId: number,
    plBusinessTypeIds: number[]
  ): Promise<PlSegmentBusinessTypeEntity[]> {
    return this.createQueryBuilder('plSegmentBusinessType')
      .where('plSegmentBusinessType.plSegmentId = :plSegmentId', {
        plSegmentId
      })
      .andWhere('plSegmentBusinessType.plBusinessTypeId IN (:plBusinessTypeIds)', {
        plBusinessTypeIds
      })
      .getMany();
  }
}
