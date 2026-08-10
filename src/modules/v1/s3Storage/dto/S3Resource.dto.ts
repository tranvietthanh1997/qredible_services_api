/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class S3ResourceDto {
  @ApiProperty()
  @IsNotEmpty()
  s3ResourceId: number;
}
