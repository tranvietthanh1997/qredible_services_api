/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Module } from '@nestjs/common';

import { AppStackController } from './AppStack.controller';
import { AppStackService } from './AppStack.service';
import { TypeOrmExModule } from '../typeOrmEx/TypeOrmEx.module';
import { AppStackSettingRepository } from '~common/repositories/AppStackSetting.repository';

@Module({
  imports: [TypeOrmExModule.forCustomRepository([AppStackSettingRepository])],
  controllers: [AppStackController],
  providers: [AppStackService]
})
export class AppStackModule {}
