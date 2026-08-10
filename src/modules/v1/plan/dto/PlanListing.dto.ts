/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional } from 'class-validator';

import { PaginationOption } from '~common/dto';
import { PlanStatus, Region, System } from '~common/enums';

export const PLAN_LISTING_SORT_PROPERTIES = [
  'CREATED_AT',
  'TITLE',
  'STATUS',
  'MONTHLY_FEE',
  'ANNUAL_FEE',
  'DESCRIPTION'
] as const;

export type PlanListingSortProperty = (typeof PLAN_LISTING_SORT_PROPERTIES)[number];

export class PlanListingDto extends PaginationOption<PlanListingSortProperty> {
  @IsOptional()
  @ApiPropertyOptional()
  readonly status: PlanStatus;

  @IsOptional()
  @ApiPropertyOptional()
  readonly name: string;

  @IsOptional()
  @ApiPropertyOptional()
  readonly system: System;

  @IsOptional()
  @ApiPropertyOptional()
  readonly region: Region;

  @IsOptional()
  @ApiPropertyOptional()
  @IsArray()
  readonly planIds: number[];

  @ApiPropertyOptional({
    enum: [...PLAN_LISTING_SORT_PROPERTIES]
  })
  @IsOptional()
  readonly sortProperty: PlanListingSortProperty;
}
