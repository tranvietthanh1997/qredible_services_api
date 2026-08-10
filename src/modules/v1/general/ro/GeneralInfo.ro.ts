/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

import { BusinessTypeRo, SegmentRo } from '.';

export class GeneralInfoRo {
  @ApiProperty({ type: BusinessTypeRo, isArray: true })
  businessTypes: BusinessTypeRo[];

  @ApiProperty({ type: SegmentRo, isArray: true })
  segments: SegmentRo[];
}
