/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

export class InsertNavigationItemRo {
  @ApiProperty()
  plNavigationItemId: number;
}
