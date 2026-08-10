/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UploadFileResultRo {
  @ApiProperty()
  index: number;

  @ApiPropertyOptional()
  key?: string;

  @ApiProperty({ enum: ['SUCCESS', 'FAILED'] })
  result: 'SUCCESS' | 'FAILED';

  @ApiPropertyOptional()
  message?: string;
}
