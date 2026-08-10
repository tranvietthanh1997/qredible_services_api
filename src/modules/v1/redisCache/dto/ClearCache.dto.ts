/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional } from 'class-validator';

export class ClearCacheDto {
  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  cacheNames: string[];
}
