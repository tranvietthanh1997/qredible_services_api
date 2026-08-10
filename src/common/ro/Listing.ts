/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

import { ListRo } from './List.ro';
import { PaginationRo } from './Pagination.ro';

export class ListingRo<T> extends ListRo<T> {
  @IsNotEmpty()
  @ApiProperty({ type: PaginationRo })
  pagination: PaginationRo;
}
