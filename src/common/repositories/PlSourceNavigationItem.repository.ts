/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlSourceNavigationItemEntity } from '~common/entities/PlSourceNavigationItem.entity';
import { Relation } from '~common/types';

@CustomRepository(PlSourceNavigationItemEntity)
export class PlSourceNavigationItemRepository extends BaseRepository<PlSourceNavigationItemEntity> {
  async findBySourceId(
    plSourceId: number,
    relations: Relation<PlSourceNavigationItemEntity, 1>[] = []
  ): Promise<PlSourceNavigationItemEntity[]> {
    return await this.find({ where: { plSourceId: plSourceId }, relations });
  }

  async findBySourceIds(plSourceIds: number[]): Promise<PlSourceNavigationItemEntity[]> {
    if (!plSourceIds?.length) {
      return [];
    }
    const queryBuilder = this.createQueryBuilder('plSourceNavigationItem')
      .innerJoinAndSelect('plSourceNavigationItem.plNavigationItem', 'plNavigationItem')
      .where('plSourceNavigationItem.plSourceId IN (:plSourceIds)', { plSourceIds: plSourceIds });
    return queryBuilder.getMany();
  }
}
