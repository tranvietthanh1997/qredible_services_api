/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlPlanFeatureEntity } from '~common/entities/PlPlanFeature.entity';

@CustomRepository(PlPlanFeatureEntity)
export class PlPlanFeatureRepository extends BaseRepository<PlPlanFeatureEntity> {}
