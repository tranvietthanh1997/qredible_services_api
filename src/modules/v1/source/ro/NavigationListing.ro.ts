/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { ApiProperty } from '@nestjs/swagger';

import { NavigationItemRO } from './SourceDetail.ro';

export class NavigationItemListingRo {
  @ApiProperty({ type: [NavigationItemRO] })
  readonly items: NavigationItemRO[];
}
