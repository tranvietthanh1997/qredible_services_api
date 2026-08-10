/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Module } from '@nestjs/common';

import { GeneralController } from './general.controller';
import { GeneralService } from './general.service';
import { TypeOrmExModule } from '../typeOrmEx/TypeOrmEx.module';
import { PlBusinessTypeRepository } from '~common/repositories/PlBusinessType.repository';
import { PlSegmentRepository } from '~common/repositories/PlSegment.repository';

@Module({
  imports: [TypeOrmExModule.forCustomRepository([PlSegmentRepository, PlBusinessTypeRepository])],
  controllers: [GeneralController],
  providers: [GeneralService]
})
export class GeneralModule {}
