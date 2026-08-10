/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { AcRoleEntity } from '~common/entities/AcRole.entity';
import { System, Role } from '~common/enums';

@CustomRepository(AcRoleEntity)
export class AcRoleRepository extends BaseRepository<AcRoleEntity> {
  findOneByNameAndSystem(roleName: Role, system: System): Promise<AcRoleEntity> {
    return this.findOneBy({
      name: roleName,
      system: system
    });
  }

  public async findUserRoles(userId: number): Promise<AcRoleEntity[]> {
    const queryBuilder = this.createQueryBuilder('role')
      .innerJoin('role.acUserRoles', 'acUserRole')
      .where('acUserRole.userId = :userId AND role.system = :system', {
        userId,
        system: System.Q_PLATFORM
      });

    const userRoles = await queryBuilder.getMany();

    return userRoles;
  }
}
