/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

import { PlanCreateDto } from '.';

export class PlanUpdateDto extends PartialType(PlanCreateDto) {
  @IsNotEmpty()
  @IsNumber()
  readonly plPlanId: number;
}
