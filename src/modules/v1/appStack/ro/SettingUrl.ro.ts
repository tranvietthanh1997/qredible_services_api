/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional } from 'class-validator';

import { AppStackUrlType } from '~common/enums';

export class SettingUrlRo {
  @IsNotEmpty()
  @IsEnum(AppStackUrlType)
  @ApiProperty({ enum: AppStackUrlType })
  type: AppStackUrlType;

  @IsOptional()
  @ApiProperty()
  destination: string;

  @IsOptional()
  @ApiProperty()
  description: string;
}
