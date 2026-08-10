/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

import { PlanListingItemRo } from './PlanListing.ro';
import { FeatureStatus, RestrictionState } from '~common/enums';
import { DurationUnit } from '~common/enums/DurationUnit.enum';

export class PlanFeatureRestriction {
  @ApiProperty({ enum: RestrictionState })
  state: RestrictionState;

  @ApiProperty()
  delayDuration: number;

  @ApiProperty({ enum: DurationUnit })
  delayUnit: DurationUnit;

  @ApiProperty()
  sourceIds: number[];
}

export class PlanIncludeCompanyType {
  @ApiProperty()
  plSegmentId: number;

  @ApiProperty()
  plBusinessTypeIds: number[];
}

export class FeaturePlanDetail {
  @ApiProperty()
  plFeatureId: number;

  @ApiProperty()
  plParentFeatureId: number;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  summary: string;

  @ApiProperty()
  subscriptionPrice: number;

  @ApiProperty()
  addonPrice: number;

  @ApiProperty({ enum: FeatureStatus })
  status: FeatureStatus;

  @ApiProperty()
  listInAddons: boolean;

  @ApiProperty({ type: PlanFeatureRestriction })
  restriction: PlanFeatureRestriction;
}

export class PlanDetailRo extends PlanListingItemRo {
  @ApiProperty({ type: [PlanIncludeCompanyType] })
  includedCompanyTypes: PlanIncludeCompanyType[];

  @ApiProperty()
  includedPlanIds: number[];

  @ApiProperty()
  trialDuration: number;

  @ApiProperty({ enum: DurationUnit })
  trialUnit: DurationUnit;

  @ApiProperty({ type: [FeaturePlanDetail] })
  features: FeaturePlanDetail[];

  @ApiProperty({ type: [FeaturePlanDetail] })
  focusFeatures: FeaturePlanDetail[];
}
