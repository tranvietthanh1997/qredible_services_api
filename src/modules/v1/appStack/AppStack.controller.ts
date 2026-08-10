/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Body, Controller, Get, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { AppStackService } from './AppStack.service';
import { AppStackSettingUpdateDto, QueryAppStackSettingDto } from './dto';
import { GetAppStackSettingsRo } from './ro/GetAppStackSettings.ro';
import { BaseController } from '~common/controllers';
import { ApiSingleResponse } from '~common/decorators';
import { CoreApiResponse } from '~common/responses';
import { SuccessRo } from '~common/ro';

@ApiTags('v1/appStacks')
@Controller({
  path: 'appStacks',
  version: '1'
})
export class AppStackController extends BaseController {
  constructor(private readonly appStackService: AppStackService) {
    super();
  }

  @Get('settings')
  @ApiBearerAuth()
  @ApiSingleResponse({
    dataRo: GetAppStackSettingsRo
  })
  async getAppStackSettings(@Query() dto: QueryAppStackSettingDto): Promise<CoreApiResponse<GetAppStackSettingsRo>> {
    const result = await this.appStackService.getAppStackSettings(dto);
    return CoreApiResponse.success(result);
  }

  @Patch('settings')
  @ApiSingleResponse({ dataRo: SuccessRo })
  async updateAppStackSetting(@Body() dto: AppStackSettingUpdateDto): Promise<CoreApiResponse<SuccessRo>> {
    const result = await this.appStackService.updateAppStackSetting(dto);
    return CoreApiResponse.success({ success: result });
  }
}
