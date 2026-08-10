/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Module } from '@nestjs/common';

import { FeatureController } from './Feature.controller';
import { FeatureService } from './Feature.service';
import { TypeOrmExModule } from '../typeOrmEx/TypeOrmEx.module';
import { PlFeatureNewRepository } from '~common/repositories/PlFeatureNew.repository';
import { PlFeatureSourceRepository } from '~common/repositories/PlFeatureSource.repository';
import { PlPlanFeatureNewRepository } from '~common/repositories/PlPlanFeatureNew.repository';
import { PlPlanFeatureSourceRestrictionRepository } from '~common/repositories/PlPlanFeatureSourceRestriction.repository';
import { PlSourceRepository } from '~common/repositories/PlSource.repository';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      PlFeatureNewRepository,
      PlSourceRepository,
      PlFeatureSourceRepository,
      PlPlanFeatureSourceRestrictionRepository,
      PlPlanFeatureNewRepository
    ])
  ],
  controllers: [FeatureController],
  providers: [FeatureService],
  exports: [FeatureService]
})
export class FeatureModule {}
