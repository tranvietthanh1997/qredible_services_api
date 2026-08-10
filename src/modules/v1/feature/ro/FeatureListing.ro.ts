/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { BaseFeatureRo } from './BaseFeature.ro';
import { VariableDefinitionRo } from './VariableDefinition.ro';
import { FeatureConfigDto } from '~common/dto/FeatureConfig.dto';
import { FeatureStatus } from '~common/enums/FeatureStatus.enum';
import { ListingRo } from '~common/ro';
import { SourceDetailRo } from '~modules/v1/source/ro/SourceDetail.ro';

export class PlanRo {
  @ApiProperty()
  readonly plPlanId: number;

  @ApiProperty()
  readonly name: string;
}
export class FeatureListingItemRo extends BaseFeatureRo {
  @ApiProperty()
  readonly plParentFeatureId: number;

  @ApiProperty()
  readonly title: string;

  @ApiProperty()
  readonly description: string;

  @ApiProperty()
  readonly featureUuid: string;

  @ApiPropertyOptional({ nullable: true })
  readonly slug?: string | null;

  @ApiProperty()
  readonly subscriptionPrice: number;

  @ApiProperty()
  readonly addonPrice: number;

  @ApiProperty()
  readonly status: FeatureStatus;

  @ApiProperty()
  readonly createdAt: Date;

  @ApiProperty()
  readonly summary?: string;

  @ApiProperty()
  readonly listInAddons?: boolean;

  @ApiProperty({ type: [SourceDetailRo] })
  readonly sources?: SourceDetailRo[];

  @ApiProperty({ type: [PlanRo] })
  readonly plans: PlanRo[];

  @ApiPropertyOptional({ type: FeatureConfigDto, nullable: true })
  readonly featureConfig?: FeatureConfigDto | null;

  @ApiPropertyOptional({ type: [VariableDefinitionRo] })
  readonly variableRegistry?: VariableDefinitionRo[];
}

export class FeatureListingRo extends ListingRo<FeatureListingItemRo> {}
