/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateNavigationItemDto {
  @ApiProperty()
  @IsNotEmpty()
  readonly plNavigationItemId: number;

  @ApiProperty()
  @IsNotEmpty()
  readonly name: string;
}
