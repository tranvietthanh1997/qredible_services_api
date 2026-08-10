/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { UserRo } from './ro/User.ro';
import { UserEntity } from '~common/entities/User.entity';
import { UserRepository } from '~common/repositories/User.repository';
import { BaseService } from '~common/services';

@Injectable()
export class UserService extends BaseService {
  constructor(
    @InjectRepository(UserRepository)
    private readonly userRepository: UserRepository
  ) {
    super();
  }

  public async getUserByField(field: string, value: string | number): Promise<UserEntity> {
    const user = await this.userRepository.findOne({
      where: { [field]: value }
    });

    return user;
  }

  async getUsers(userIds: number[]): Promise<UserRo[]> {
    const userEntities = await this.userRepository
      .createQueryBuilder('user')
      .innerJoinAndSelect('user.userProfile', 'userProfile')
      .where('user.id IN (:userIds)', { userIds })
      .getMany();

    return userEntities.map((userEntity) => new UserRo(userEntity));
  }
}
