/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

import { BasePlanRo } from './BasePlan.ro';
import { PlanMenuRo } from './PlanMenu.ro';
import { FeatureStatus, PlanStatus } from '~common/enums';
import { PlanCurrencyEnum } from '~common/enums/PlanCurrency.enum';
import { ListingRo } from '~common/ro';

export class PlanFeatureListingRo {
  @ApiProperty()
  readonly plFeatureId: number;

  @ApiProperty()
  readonly plParentFeatureId: number;

  @ApiProperty()
  readonly title: string;

  @ApiProperty({ enum: FeatureStatus })
  readonly status: FeatureStatus;
}
export class PlanListingItemRo extends BasePlanRo {
  @ApiProperty()
  readonly name: string;

  @ApiProperty()
  readonly description: string;

  @ApiProperty()
  readonly isStarter: boolean;

  @ApiProperty()
  readonly detailDescription: object;

  @ApiProperty({ enum: PlanStatus })
  readonly status: PlanStatus;

  @ApiProperty()
  readonly metadata: unknown;

  @ApiProperty()
  readonly monthlyFee: number;

  @ApiProperty()
  readonly annualFee: number;

  @ApiProperty()
  readonly featureCount?: number;

  @ApiProperty({ type: [PlanFeatureListingRo] })
  readonly features?: PlanFeatureListingRo[];

  @ApiProperty()
  readonly userCount: number;

  @ApiProperty({ type: PlanMenuRo })
  readonly menu: PlanMenuRo;

  @ApiProperty()
  readonly enableCcPaymentMonthly: boolean;

  @ApiProperty()
  readonly enableCcPaymentAnnually: boolean;

  @ApiProperty()
  readonly enableEftPaymentMonthly: boolean;

  @ApiProperty()
  readonly enableEftPaymentAnnually: boolean;

  @ApiProperty()
  readonly currency: PlanCurrencyEnum;

  @ApiProperty()
  readonly enableSkipPaywall: boolean;

  @ApiProperty()
  readonly isShowPaywall: boolean;
}

export class PlanListingRo extends ListingRo<PlanListingItemRo> {}
