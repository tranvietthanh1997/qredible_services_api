/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { QueryRunner } from 'typeorm';

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { UserProfileEntity } from '~common/entities/UserProfile.entity';

@CustomRepository(UserProfileEntity)
export class UserProfileRepository extends BaseRepository<UserProfileEntity> {
  public async findOneByUser(userId: number, queryRunner?: QueryRunner): Promise<UserProfileEntity> {
    return await this.createQueryBuilder('userProfile', queryRunner)
      .where('userProfile.userId = :userId', { userId })
      .getOne();
  }
}
