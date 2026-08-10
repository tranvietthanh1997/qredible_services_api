/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiHideProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class SortOption<T> {
  @ApiHideProperty()
  @IsNotEmpty()
  sortProperty: T;

  @ApiPropertyOptional({
    enum: ['ASC', 'DESC']
  })
  @IsOptional()
  sortDirection: 'ASC' | 'DESC';
}
