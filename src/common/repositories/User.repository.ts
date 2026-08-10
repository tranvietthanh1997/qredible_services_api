/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { QueryRunner } from 'typeorm';

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { UserEntity } from '~common/entities/User.entity';
import { System } from '~common/enums';
import { ApiErrorException } from '~common/exceptions';

@CustomRepository(UserEntity)
export class UserRepository extends BaseRepository<UserEntity> {
  public async findOneByIdWithRoleRelations(userId: number): Promise<UserEntity> {
    return await this.createQueryBuilder('user')
      .leftJoinAndSelect('user.acUserRoles', 'acUserRole')
      .leftJoinAndSelect('acUserRole.role', 'role')
      .where('user.id = :userId', { userId })
      .getOne();
  }

  public async findUserWithAcUserRole(email: string): Promise<UserEntity> {
    return await this.createQueryBuilder('user')
      .leftJoinAndSelect('user.acUserRoles', 'acUserRole')
      .where('user.email LIKE :email AND user.system = :system AND user.delete = :delete', {
        email: email,
        system: System.Q_PLATFORM,
        delete: false
      })
      .getOne();
  }

  public async findByIds(userIds: number[], queryRunner?: QueryRunner): Promise<UserEntity[]> {
    return await this.createQueryBuilder('user', queryRunner)
      .where('user.id in (:userIds)', { userIds: userIds })
      .andWhere('user.delete = :isDeleted', { isDeleted: false })
      .getMany();
  }

  public async findByIdOrThrow(userId: number): Promise<UserEntity> {
    const user = await this.findOneBy({ id: userId });
    if (!user) {
      throw ApiErrorException.userNotFoundException(userId);
    }
    return user;
  }

  public async findByIdWithProfile(userId: number): Promise<UserEntity> {
    return await this.createQueryBuilder('user')
      .leftJoinAndSelect('user.userProfile', 'userProfile')
      .where('user.id = :userId', {
        userId
      })
      .getOne();
  }
}
