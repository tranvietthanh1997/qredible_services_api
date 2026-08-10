/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class FeatureNewDetailDto {
  @ApiProperty()
  @IsNotEmpty()
  readonly plFeatureId: number;
}
