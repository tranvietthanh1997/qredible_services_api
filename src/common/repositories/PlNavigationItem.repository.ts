/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlNavigationItemEntity } from '~common/entities/PlNavigationItem.entity';
import { ApiErrorException } from '~common/exceptions';
import { Relation } from '~common/types';

@CustomRepository(PlNavigationItemEntity)
export class PlNavigationItemRepository extends BaseRepository<PlNavigationItemEntity> {
  async findByIdOrThrow(
    plNavigationItemId: number,
    relations: Relation<PlNavigationItemEntity, 1>[] = []
  ): Promise<PlNavigationItemEntity> {
    const plNavigationItem = await this.findOne({ where: { id: plNavigationItemId }, relations: relations });

    if (!plNavigationItem) {
      throw ApiErrorException.navigationItemNotFoundException(plNavigationItemId);
    }
    return plNavigationItem;
  }

  findByIds(plNavigationItemIds: number[]): Promise<PlNavigationItemEntity[]> {
    const queryBuilder = this.createQueryBuilder('plNavigationItem').where(
      'plNavigationItem.id IN (:plNavigationItemIds)',
      { plNavigationItemIds: plNavigationItemIds }
    );
    return queryBuilder.getMany();
  }
}
