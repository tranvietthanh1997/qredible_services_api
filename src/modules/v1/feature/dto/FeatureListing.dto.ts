/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

import { PaginationOption } from '~common/dto';
import { FeatureStatus } from '~common/enums';

export const FEATURE_LISTING_SORT_PROPERTIES = [
  'CREATED_AT',
  'TITLE',
  'STATUS',
  'DESCRIPTION',
  'SUBSCRIPTION_PRICE',
  'ADDON_PRICE'
] as const;

export type FeatureListingSortProperty = (typeof FEATURE_LISTING_SORT_PROPERTIES)[number];

export class FeatureListingDto extends PaginationOption<FeatureListingSortProperty> {
  @IsOptional()
  @ApiPropertyOptional()
  readonly status: FeatureStatus;

  @IsOptional()
  @ApiPropertyOptional()
  readonly title: string;

  @ApiPropertyOptional({
    enum: [...FEATURE_LISTING_SORT_PROPERTIES]
  })
  @IsOptional()
  readonly sortProperty: FeatureListingSortProperty = 'CREATED_AT';
}
