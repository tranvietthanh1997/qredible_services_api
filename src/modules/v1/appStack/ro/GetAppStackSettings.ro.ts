/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

import { AppStackSettingDetailRo } from './AppStackSettingDetail.ro';

export class GetAppStackSettingsRo {
  @ApiProperty({ type: [AppStackSettingDetailRo] })
  items: AppStackSettingDetailRo[];
}
