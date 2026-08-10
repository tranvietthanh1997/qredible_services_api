/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { FindOptionsOrder } from 'typeorm';

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlBusinessTypeEntity } from '~common/entities/PlBusinessType.entity';
import { Relation } from '~common/types';

@CustomRepository(PlBusinessTypeEntity)
export class PlBusinessTypeRepository extends BaseRepository<PlBusinessTypeEntity> {
  async findAllWithRelations(
    relations?: Relation<PlBusinessTypeEntity, 1>[],
    order?: FindOptionsOrder<PlBusinessTypeEntity>
  ): Promise<PlBusinessTypeEntity[]> {
    return this.find({
      relations,
      order
    });
  }
}
