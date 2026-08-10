/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Log } from '@algoan/nestjs-logging-interceptor';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { PlanCreateDto, PlanUpdateDto } from './dto';
import { PlanDetailDto } from './dto/PlanDetail.dto';
import { PlanListingDto } from './dto/PlanListing.dto';
import { PlanService } from './Plan.service';
import { BasePlanRo } from './ro';
import { PlanDetailRo } from './ro/PlanDetail.ro';
import { PlanListingItemRo, PlanListingRo } from './ro/PlanListing.ro';
import { PlanMenuRo } from './ro/PlanMenu.ro';
import { BaseController } from '~common/controllers';
import { ApiSingleResponse, CurrentUser } from '~common/decorators';
import { ApiPaginatedResponse } from '~common/decorators';
import { UserEntity } from '~common/entities/User.entity';
import { JwtAuthGuard } from '~common/guards/JwtAuth.guard';
import { CoreApiResponse } from '~common/responses';
import { SuccessRo } from '~common/ro';

@ApiTags('v1/plans')
@Controller({
  path: 'plans',
  version: '1'
})
export class PlanController extends BaseController {
  constructor(private readonly planService: PlanService) {
    super();
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: BasePlanRo })
  @Log({
    mask: {
      request: ['detailDescription']
    }
  })
  async createPlan(@CurrentUser() user: UserEntity, @Body() dto: PlanCreateDto): Promise<CoreApiResponse<BasePlanRo>> {
    const result = await this.planService.createPlan(user, dto);
    return CoreApiResponse.success(result);
  }

  @Patch()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: BasePlanRo })
  @Log({
    mask: {
      request: ['detailDescription']
    }
  })
  async updatePlan(@CurrentUser() user: UserEntity, @Body() dto: PlanUpdateDto): Promise<CoreApiResponse<BasePlanRo>> {
    const result = await this.planService.updatePlan(user, dto);
    return CoreApiResponse.success(result);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: SuccessRo })
  async deletePlan(@CurrentUser() user: UserEntity, @Param('id') planId: number): Promise<CoreApiResponse<SuccessRo>> {
    const result = await this.planService.deletePlan(user, planId);
    return CoreApiResponse.success({ success: result });
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiPaginatedResponse({
    dataRo: PlanListingItemRo,
    customListingRo: PlanListingRo
  })
  @Log({
    mask: {
      response: ['detail.items.detailDescription']
    }
  })
  async getPlanListing(@Query() dto: PlanListingDto): Promise<CoreApiResponse<PlanListingRo>> {
    const result = await this.planService.planListing(dto);
    return CoreApiResponse.success(result);
  }

  @Get('/menus')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({
    dataRo: [PlanMenuRo]
  })
  async getPlanMenuList(): Promise<CoreApiResponse<PlanMenuRo[]>> {
    const result: PlanMenuRo[] = await this.planService.getPlanMenuList();
    return CoreApiResponse.success(result);
  }

  @Get('/:plPlanId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({
    dataRo: PlanDetailRo
  })
  @Log({
    mask: {
      response: ['detail.detailDescription']
    }
  })
  async getPlanDetail(@Param() { plPlanId }: PlanDetailDto): Promise<CoreApiResponse<PlanDetailRo>> {
    const result = await this.planService.getPlanDetail(plPlanId);
    return CoreApiResponse.success(result);
  }
}
