/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { IsArray, IsEnum, IsNotEmpty, IsNumber, IsOptional, ValidateIf } from 'class-validator';

import { DurationUnit, RestrictionState } from '~common/enums';

export class PlanFeatureRestrictionDto {
  @IsNotEmpty()
  @IsEnum(RestrictionState)
  readonly state: RestrictionState;

  @IsOptional()
  @IsNumber()
  readonly delayDuration: number;

  @IsNotEmpty()
  @IsEnum(DurationUnit)
  @ValidateIf((o) => o.delayDuration != null)
  readonly delayUnit: DurationUnit;

  @IsNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  readonly sourceIds: number[];
}
