/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { FeatureCreateDto, FeatureUpdateDto } from './dto';
import { FeatureListingDto } from './dto/FeatureListing.dto';
import { FeatureNewDetailDto } from './dto/FeatureNewDetail.dto';
import { FeatureService } from './Feature.service';
import { BaseFeatureRo } from './ro';
import { FeatureListingItemRo, FeatureListingRo } from './ro/FeatureListing.ro';
import { VariableDefinitionRo } from './ro/VariableDefinition.ro';
import { BaseController } from '~common/controllers';
import { ApiPaginatedResponse, ApiSingleResponse, CurrentUser } from '~common/decorators';
import { UserEntity } from '~common/entities/User.entity';
import { JwtAuthGuard } from '~common/guards/JwtAuth.guard';
import { CoreApiResponse } from '~common/responses';
import { SuccessRo } from '~common/ro';

@ApiTags('v1/features')
@Controller({
  path: 'features',
  version: '1'
})
export class FeatureController extends BaseController {
  constructor(private readonly featureService: FeatureService) {
    super();
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: BaseFeatureRo })
  async createFeature(
    @CurrentUser() user: UserEntity,
    @Body() dto: FeatureCreateDto
  ): Promise<CoreApiResponse<BaseFeatureRo>> {
    const result = await this.featureService.createFeature(user, dto);
    return CoreApiResponse.success(result);
  }

  @Patch()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: BaseFeatureRo })
  async updateFeature(
    @CurrentUser() user: UserEntity,
    @Body() dto: FeatureUpdateDto
  ): Promise<CoreApiResponse<BaseFeatureRo>> {
    const result = await this.featureService.updateFeature(user, dto);
    return CoreApiResponse.success(result);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: SuccessRo })
  async deleteFeature(
    @CurrentUser() user: UserEntity,
    @Param('id') featureId: number
  ): Promise<CoreApiResponse<SuccessRo>> {
    const result = await this.featureService.deleteFeature(user, featureId);
    return CoreApiResponse.success({ success: result });
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiPaginatedResponse({
    dataRo: FeatureListingItemRo,
    customListingRo: FeatureListingRo
  })
  async getFeatureListing(@Query() dto: FeatureListingDto): Promise<CoreApiResponse<FeatureListingRo>> {
    const result = await this.featureService.featureListing(dto);
    return CoreApiResponse.success(result);
  }

  @Get('variables')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: [VariableDefinitionRo] })
  getVariableRegistry(): CoreApiResponse<VariableDefinitionRo[]> {
    const result = this.featureService.getVariableRegistry();
    return CoreApiResponse.success(result);
  }

  @Get('/:plFeatureId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({
    dataRo: FeatureListingItemRo
  })
  async getFeatureDetail(
    @Param() { plFeatureId }: FeatureNewDetailDto
  ): Promise<CoreApiResponse<FeatureListingItemRo>> {
    const result = await this.featureService.getFeatureDetail(plFeatureId);
    return CoreApiResponse.success(result);
  }
}
