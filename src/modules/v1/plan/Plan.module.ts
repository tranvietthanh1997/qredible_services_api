/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Module } from '@nestjs/common';

import { PlanController } from './Plan.controller';
import { PlanService } from './Plan.service';
import { TypeOrmExModule } from '../typeOrmEx/TypeOrmEx.module';
import { PlCompanySubscriptionRepository } from '~common/repositories/PlCompanySubscription.repository';
import { PlFeatureNewRepository } from '~common/repositories/PlFeatureNew.repository';
import { PlPlanRepository } from '~common/repositories/PlPlan.repository';
import { PlPlanFeatureNewRepository } from '~common/repositories/PlPlanFeatureNew.repository';
import { PlPlanMenuRepository } from '~common/repositories/PlPlanMenu.repository';
import { PlPlanSegmentBusinessTypeRepository } from '~common/repositories/PlPlanSegmentBusinessType.repository';
import { PlSegmentBusinessTypeRepository } from '~common/repositories/PlSegmentBusinessType.repository';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      PlFeatureNewRepository,
      PlPlanFeatureNewRepository,
      PlPlanRepository,
      PlSegmentBusinessTypeRepository,
      PlCompanySubscriptionRepository,
      PlPlanSegmentBusinessTypeRepository,
      PlPlanMenuRepository
    ])
  ],
  controllers: [PlanController],
  providers: [PlanService],
  exports: [PlanService]
})
export class PlanModule {}
