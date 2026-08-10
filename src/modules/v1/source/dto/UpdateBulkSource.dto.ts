/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional } from 'class-validator';

import { MenuType } from '~common/enums/MenuType.enum';

export class UpdateBulkSourceDto {
  @ApiProperty({ type: Number, isArray: true })
  @IsNotEmpty()
  readonly plSourceIds: number[];

  @ApiProperty({ type: Number, isArray: true })
  @IsNotEmpty()
  readonly plNavigationItemIds: number[];

  @ApiPropertyOptional()
  @IsOptional()
  readonly description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsIn([MenuType.HORIZONTAL, MenuType.VERTICAL])
  readonly menu: MenuType;
}
