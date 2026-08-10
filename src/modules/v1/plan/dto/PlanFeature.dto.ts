/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, ValidateNested } from 'class-validator';

import { PlanFeatureRestrictionDto } from './PlanFeatureRestriction.dto';

export class PlanFeatureDto {
  @IsNotEmpty()
  readonly plFeatureId: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => PlanFeatureRestrictionDto)
  readonly restriction: PlanFeatureRestrictionDto;
}
