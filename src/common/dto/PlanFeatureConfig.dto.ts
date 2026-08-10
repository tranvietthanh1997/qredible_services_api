/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';

import { PlanFeatureConfigStatus } from '~common/enums/PlanFeatureConfigStatus.enum';

export class PlanFeatureConfigDto {
  @ApiPropertyOptional()
  @IsOptional()
  available: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  included: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  clientThreshold: number;

  @ApiPropertyOptional()
  @IsOptional()
  qtransactDiscount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsIn([PlanFeatureConfigStatus.ACTIVE, PlanFeatureConfigStatus.DISABLED, PlanFeatureConfigStatus.HIDDEN])
  status: PlanFeatureConfigStatus;
}
