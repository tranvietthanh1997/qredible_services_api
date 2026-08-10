import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

import { SourceStatus } from '~common/enums';
import { MenuType } from '~common/enums/MenuType.enum';

/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
export class SourceUpdateDto {
  @IsNotEmpty()
  readonly plSourceId: number;

  @IsOptional()
  @ApiPropertyOptional()
  @MaxLength(511)
  readonly title: string;

  @IsOptional()
  @ApiPropertyOptional()
  @MaxLength(1023)
  readonly description: string;

  @IsOptional()
  @ApiPropertyOptional()
  @MaxLength(255)
  readonly elementIdentity: string;

  @IsOptional()
  @ApiPropertyOptional()
  readonly status: SourceStatus;

  @IsOptional()
  @ApiPropertyOptional()
  readonly screenshotUploadKey: string;

  @IsOptional()
  @ApiPropertyOptional()
  readonly plNavigationItemIds: number[];

  @IsOptional()
  @ApiPropertyOptional()
  readonly plFeatureIds: number[];

  @IsOptional()
  @ApiPropertyOptional()
  @IsIn([MenuType.HORIZONTAL, MenuType.VERTICAL])
  readonly menu: MenuType;
}
