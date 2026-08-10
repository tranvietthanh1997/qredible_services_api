/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

import { GeneralRequestField } from '~common/enums';

export class GeneralInfoDto {
  @IsNotEmpty()
  @ApiProperty({ enum: GeneralRequestField, isArray: true })
  readonly requestFields: GeneralRequestField[];
}
