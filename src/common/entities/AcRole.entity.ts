/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, OneToMany } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { AcUserRoleEntity } from './AcUserRole.entity';
import { System } from '../enums/System.enum';

@Entity('ac_role')
export class AcRoleEntity extends AbstractEntity<AcRoleEntity> {
  @Column('varchar', { name: 'name', length: 256 })
  name: string;

  @Column('enum', {
    name: 'system',
    nullable: true,
    enum: System
  })
  system: System;

  @Column('text', { name: 'description', nullable: true })
  description: string | null;

  @Column({ name: 'active', type: 'boolean', width: 1, default: false })
  active: boolean;

  @OneToMany(() => AcUserRoleEntity, (acUserRole) => acUserRole.role)
  acUserRoles: AcUserRoleEntity[];
}
