/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { ApiProperty } from '@nestjs/swagger';

import { SettingItemRo } from './SettingItem.ro';

export class AppStackSettingRo {
  @ApiProperty({ type: [SettingItemRo] })
  settings: SettingItemRo[];
}
