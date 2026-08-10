/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, Max, Min } from 'class-validator';

export class PaginationOption<SortType> {
  static readonly DEFAULT_ITEM_PER_PAGE = 25;
  static readonly DEFAULT_CURRENT_PAGE = 1;

  /**
   * the amount of items to be requested per page
   */
  @IsOptional()
  @ApiPropertyOptional({ type: Number })
  @IsNumber()
  @Min(1)
  @Max(99999)
  @Type(() => Number)
  itemsPerPage: number = PaginationOption.DEFAULT_ITEM_PER_PAGE;

  /**
   * the page that is requested
   */
  @IsOptional()
  @ApiPropertyOptional({ type: Number })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  currentPage: number = PaginationOption.DEFAULT_CURRENT_PAGE;

  sortProperty: SortType;

  @ApiPropertyOptional({
    enum: ['ASC', 'DESC']
  })
  @IsOptional()
  sortDirection: 'ASC' | 'DESC' = 'ASC';
}
