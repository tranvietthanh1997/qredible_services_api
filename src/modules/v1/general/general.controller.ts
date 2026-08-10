/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Body, Controller, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { GeneralInfoDto } from './dto/General.dto';
import { GeneralService } from './general.service';
import { GeneralInfoRo } from './ro/GeneralInfo.ro';
import { BaseController } from '~common/controllers';
import { ApiSingleResponse } from '~common/decorators/ApiSingleResponse.decorator';
import { CoreApiResponse } from '~common/responses';

@ApiTags('v1/general')
@Controller({
  path: 'General',
  version: '1'
})
@UsePipes(new ValidationPipe())
export class GeneralController extends BaseController {
  constructor(private readonly generalService: GeneralService) {
    super();
  }

  @Post('/generalInfo')
  @ApiSingleResponse({ dataRo: GeneralInfoRo })
  async getGeneralInfo(@Body() generalDto: GeneralInfoDto): Promise<CoreApiResponse<GeneralInfoRo>> {
    const generalRO: GeneralInfoRo = await this.generalService.getGeneralInfo(generalDto);
    return CoreApiResponse.success(generalRO);
  }
}
