/*
 * Copyright (c) 2025, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { IsIn, IsNotEmpty } from 'class-validator';

export class UpdateLogLevelDto {
  @IsNotEmpty()
  @IsIn(['error', 'warn', 'info', 'verbose', 'debug'])
  readonly logLevel: string;
}
