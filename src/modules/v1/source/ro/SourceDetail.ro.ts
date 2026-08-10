/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

import { SourceStatus } from '~common/enums';
import { MenuType } from '~common/enums/MenuType.enum';
import { ResourceRo } from '~common/ro';

export class NavigationItemRO {
  @ApiProperty()
  readonly plNavigationItemId: number;

  @ApiProperty()
  readonly name: string;
}

export class FeatureRO {
  @ApiProperty()
  readonly plFeatureId: number;

  @ApiProperty()
  readonly title: string;
}
export class SourceDetailRo {
  @ApiProperty()
  readonly plSourceId: number;

  @ApiProperty()
  readonly title: string;

  @ApiProperty()
  readonly description: string;

  @ApiProperty()
  readonly elementIdentity: string;

  @ApiProperty()
  readonly screenshotResourceId?: number;

  @ApiProperty()
  readonly screenshotResource?: ResourceRo;

  @ApiProperty()
  readonly status?: SourceStatus;

  @ApiProperty({ type: [NavigationItemRO] })
  readonly navigationItems?: NavigationItemRO[];

  @ApiProperty({ type: [FeatureRO] })
  readonly features?: FeatureRO[];

  @ApiProperty({ enum: MenuType })
  readonly menu?: MenuType;
}
