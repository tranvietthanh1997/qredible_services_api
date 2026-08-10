/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested
} from 'class-validator';

import { CompanyTypeDto } from './CompanyType.dto';
import { PlanFeatureDto } from './PlanFeature.dto';
import { FeatureLimitsMap } from '~common/constants';
import { DurationUnit, PlanStatus, Region, System } from '~common/enums';
import { PlanCurrencyEnum } from '~common/enums/PlanCurrency.enum';

export class PlanCreateDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  readonly title: string;

  @IsOptional()
  readonly description: string;

  @IsOptional()
  @IsObject()
  readonly detailDescription: object;

  @IsNotEmpty()
  @IsNumber()
  readonly monthlyFee: number;

  @IsNotEmpty()
  @IsNumber()
  readonly annualFee: number;

  @IsOptional()
  @IsNumber()
  readonly trialDuration: number;

  @IsOptional()
  @IsEnum(DurationUnit)
  readonly trialUnit: DurationUnit;

  @IsNotEmpty()
  @IsEnum(System)
  @IsIn([System.Q_PLATFORM, System.Q_TRANSACT])
  readonly system: System;

  @IsNotEmpty()
  @IsEnum(Region)
  readonly region: Region;

  @IsOptional()
  @IsEnum(PlanStatus)
  readonly status: PlanStatus;

  @IsOptional()
  readonly metadata: unknown;

  @IsOptional()
  @IsObject()
  readonly featureLimits: FeatureLimitsMap;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  readonly includedPlanIds: number[];

  @IsOptional()
  @IsNumber()
  readonly plPlanMenuId: number;

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CompanyTypeDto)
  includedCompanyTypes: CompanyTypeDto[];

  @IsNotEmpty()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => PlanFeatureDto)
  features: PlanFeatureDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlanFeatureDto)
  focusFeatures: PlanFeatureDto[];

  @IsOptional()
  @IsBoolean()
  readonly isStarter: boolean;

  @IsOptional()
  @IsBoolean()
  readonly enableCcPaymentMonthly: boolean;

  @IsOptional()
  @IsBoolean()
  readonly enableCcPaymentAnnually: boolean;

  @IsOptional()
  @IsBoolean()
  readonly enableEftPaymentMonthly: boolean;

  @IsOptional()
  @IsBoolean()
  readonly enableEftPaymentAnnually: boolean;

  @IsOptional()
  @IsEnum(PlanCurrencyEnum)
  @IsIn([PlanCurrencyEnum.USD, PlanCurrencyEnum.CAD])
  readonly currency: PlanCurrencyEnum;

  @IsOptional()
  @IsBoolean()
  readonly enableSkipPaywall: boolean;

  @IsOptional()
  @IsBoolean()
  readonly isShowPaywall: boolean;
}
