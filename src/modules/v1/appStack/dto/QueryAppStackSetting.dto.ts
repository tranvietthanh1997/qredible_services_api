/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional } from 'class-validator';

import { Environment, Region, System } from '~common/enums';

export class QueryAppStackSettingDto {
  @IsOptional()
  @ApiPropertyOptional()
  @IsEnum(System)
  readonly system: System;

  @IsNotEmpty()
  @IsEnum(Region)
  readonly region: Region;

  @IsOptional()
  @ApiPropertyOptional()
  @IsEnum(Environment)
  readonly env: Environment;
}
