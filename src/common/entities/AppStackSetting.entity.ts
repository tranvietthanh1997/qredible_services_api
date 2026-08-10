/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { System } from '../enums/System.enum';
import { Environment, Region } from '~common/enums';
import { AppStackSettingRo } from '~modules/v1/appStack/ro';

@Entity('app_stack_setting')
export class AppStackSettingEntity extends AbstractEntity<AppStackSettingEntity> {
  @Column('enum', {
    name: 'system',
    enum: System
  })
  system: System;

  @Column('enum', {
    name: 'region',
    default: Region.US,
    enum: Region
  })
  region: Region;

  @Column('enum', {
    name: 'env',
    default: Environment.DEV,
    enum: Environment
  })
  env: Environment;

  @Column('json', { name: 'setting' })
  setting: AppStackSettingRo;
}
