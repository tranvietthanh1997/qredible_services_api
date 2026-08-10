/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

import { PaginationOption } from '~common/dto';
import { SourceStatus } from '~common/enums';

export const SOURCE_LISTING_SORT_PROPERTIES = [
  'CREATED_AT',
  'TITLE',
  'STATUS',
  'ELEMENT_IDENTITY',
  'DESCRIPTION'
] as const;

export type SourceListingSortProperty = (typeof SOURCE_LISTING_SORT_PROPERTIES)[number];

export class SourceListingDto extends PaginationOption<SourceListingSortProperty> {
  @IsOptional()
  @ApiPropertyOptional()
  readonly status: SourceStatus;

  @IsOptional()
  @ApiPropertyOptional()
  readonly elementIdentity: string;

  @IsOptional()
  @ApiPropertyOptional()
  readonly title: string;

  @ApiPropertyOptional({
    enum: [...SOURCE_LISTING_SORT_PROPERTIES]
  })
  @IsOptional()
  readonly sortProperty: SourceListingSortProperty = 'CREATED_AT';
}
