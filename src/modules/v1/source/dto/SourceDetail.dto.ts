/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class SourceDetailDto {
  @ApiProperty()
  @IsNotEmpty()
  readonly plSourceId: number;
}
