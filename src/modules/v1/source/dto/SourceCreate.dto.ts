/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsIn, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

import { SourceStatus } from '~common/enums';
import { MenuType } from '~common/enums/MenuType.enum';

export class SourceCreateDto {
  @ApiProperty()
  @IsNotEmpty()
  @MaxLength(511)
  readonly title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @MaxLength(1023)
  readonly description: string;

  @ApiProperty()
  @IsNotEmpty()
  @MaxLength(255)
  readonly elementIdentity: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsIn([SourceStatus.ACTIVE, SourceStatus.INACTIVE])
  readonly status: SourceStatus;

  @ApiProperty()
  @IsNotEmpty()
  readonly screenshotUploadKey: string;

  @IsOptional()
  @ApiPropertyOptional()
  @IsArray()
  readonly plNavigationItemIds: number[];

  @IsOptional()
  @ApiPropertyOptional()
  @IsArray()
  readonly plFeatureIds: number[];

  @ApiProperty()
  @IsNotEmpty()
  @IsIn([MenuType.HORIZONTAL, MenuType.VERTICAL])
  readonly menu: MenuType;
}
