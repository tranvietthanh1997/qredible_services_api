/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

export class RoleRO {
  @ApiProperty()
  acRoleId: number;
  @ApiProperty()
  name: string;
}

export class TokenRO {
  @ApiProperty()
  readonly accessToken: string;
  @ApiProperty()
  passwordOldInDays: number;
  @ApiProperty({ type: RoleRO, isArray: true })
  roles: RoleRO[];
}
