/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

import { AppStackSettingRo } from './AppStackSetting.ro';
import { Environment, Region, System } from '~common/enums';

export class AppStackSettingDetailRo extends AppStackSettingRo {
  @ApiProperty()
  system: System;

  @ApiProperty()
  region: Region;

  @ApiProperty()
  env: Environment;
}
