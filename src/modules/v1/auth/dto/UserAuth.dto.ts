/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UserAuthDto {
  @IsNotEmpty({ message: 'Email must be required and not empty' })
  @ApiProperty()
  readonly email: string;

  @IsNotEmpty({ message: 'Password must be required and not empty' })
  @ApiProperty()
  readonly password: string;
}
