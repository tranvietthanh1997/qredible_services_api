/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, ValidateNested } from 'class-validator';

import { SettingUrlRo } from '../ro';
import { AppStackSettingRole, Environment, Region, System } from '~common/enums';

export class AppStackSettingUpdateDto {
  @IsNotEmpty()
  @IsEnum(System)
  readonly system: System;

  @IsNotEmpty()
  @IsEnum(Region)
  readonly region: Region;

  @IsNotEmpty()
  @IsEnum(Environment)
  readonly env: Environment;

  @IsOptional()
  @IsEnum(AppStackSettingRole)
  readonly role: AppStackSettingRole;

  @IsNotEmpty()
  @Type(() => SettingUrlRo)
  @ValidateNested()
  readonly url: SettingUrlRo;
}
