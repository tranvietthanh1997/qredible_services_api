/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
export class ResourceRo {
  @ApiPropertyOptional()
  resourceId?: number;

  @ApiProperty()
  url: string;
}
