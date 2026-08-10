/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

import { SettingUrlRo } from './SettingUrl.ro';
import { AppStackSettingRole } from '~common/enums';

export class SettingItemRo {
  @ApiProperty({ enum: AppStackSettingRole })
  role: AppStackSettingRole;

  @ApiProperty({ type: [SettingUrlRo] })
  urls: SettingUrlRo[];
}
