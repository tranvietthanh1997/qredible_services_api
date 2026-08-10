/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { AcRoleEntity } from './AcRole.entity';
import { UserEntity } from './User.entity';

@Index('fk_ur_user', ['userId'], {})
@Index('fk_ur_role', ['roleId'], {})
@Entity('ac_user_role')
export class AcUserRoleEntity extends AbstractEntity<AcUserRoleEntity> {
  @Column('bigint', { name: 'user_id' })
  userId: number;

  @Column('bigint', { name: 'role_id' })
  roleId: number;

  @ManyToOne(() => AcRoleEntity, (acRole) => acRole.acUserRoles, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'role_id', referencedColumnName: 'id' }])
  role: AcRoleEntity;

  @ManyToOne(() => UserEntity, (user) => user.acUserRoles, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'user_id', referencedColumnName: 'id' }])
  user: UserEntity;
}
