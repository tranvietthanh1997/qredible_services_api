/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlS3ResourceEntity } from '~common/entities/PlS3Resource.entity';

@CustomRepository(PlS3ResourceEntity)
export class PlS3ResourceRepository extends BaseRepository<PlS3ResourceEntity> {
  async findOneById(plS3ResourceId: number): Promise<PlS3ResourceEntity> {
    return await this.findOne({
      where: {
        id: plS3ResourceId
      }
    });
  }
}
