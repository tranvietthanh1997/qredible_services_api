/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

export class BusinessTypeRo {
  @ApiProperty()
  plBusinessTypeId: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  type: string;
}
