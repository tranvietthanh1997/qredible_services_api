/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { SourceDetailDto } from './dto';
import { InsertNavigationItemDto } from './dto/InsertNavigationItem.dto';
import { SourceCreateDto } from './dto/SourceCreate.dto';
import { SourceListingDto } from './dto/SourceListing.dto';
import { SourceUpdateDto } from './dto/SourceUpdate.dto';
import { UpdateBulkSourceDto } from './dto/UpdateBulkSource.dto';
import { UpdateNavigationItemDto } from './dto/UpdateNavigationItem.dto';
import { BaseSourceRO } from './ro/BaseSource.ro';
import { InsertNavigationItemRo } from './ro/InsertNavigationItem.ro';
import { NavigationItemListingRo } from './ro/NavigationListing.ro';
import { SourceDetailRo } from './ro/SourceDetail.ro';
import { SourceListingRo } from './ro/SourceListing.ro';
import { UpdateBulkSourceRO } from './ro/UpdateBulkSource.ro';
import { UpdateNavigationItemRo } from './ro/UpdateNavigationItem.ro';
import { SourceService } from './Source.service';
import { BaseController } from '~common/controllers';
import { ApiPaginatedResponse, ApiSingleResponse } from '~common/decorators';
import { JwtAuthGuard } from '~common/guards/JwtAuth.guard';
import { CoreApiResponse } from '~common/responses';
import { SuccessRo } from '~common/ro';

@ApiTags('v1/sources')
@Controller({
  path: 'sources',
  version: '1'
})
export class SourceController extends BaseController {
  constructor(private readonly sourceService: SourceService) {
    super();
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiPaginatedResponse({
    dataRo: SourceDetailRo,
    customListingRo: SourceListingRo
  })
  async getSourceListing(@Query() dto: SourceListingDto): Promise<CoreApiResponse<SourceListingRo>> {
    const result = await this.sourceService.getSourceListing(dto);
    return CoreApiResponse.success(result);
  }

  @Get('/:plSourceId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({
    dataRo: SourceDetailRo
  })
  async getSourceDetail(@Param() { plSourceId }: SourceDetailDto): Promise<CoreApiResponse<SourceDetailRo>> {
    const result: SourceDetailRo = await this.sourceService.getSourceDetail(plSourceId);
    return CoreApiResponse.success(result);
  }

  @Get('/navigation/item')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({
    dataRo: NavigationItemListingRo
  })
  async getNavigationItem(): Promise<CoreApiResponse<NavigationItemListingRo>> {
    const result = await this.sourceService.getNavigationItem();
    return CoreApiResponse.success(result);
  }

  @Post('/navigation')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: InsertNavigationItemRo })
  async insertNavigationItem(@Body() dto: InsertNavigationItemDto): Promise<CoreApiResponse<InsertNavigationItemRo>> {
    const result = await this.sourceService.insertNavigationItem(dto);
    return CoreApiResponse.success(result);
  }

  @Patch('/navigation')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: UpdateNavigationItemRo })
  async updateNavigationItem(@Body() dto: UpdateNavigationItemDto): Promise<CoreApiResponse<UpdateNavigationItemRo>> {
    const result = await this.sourceService.updateNavigationItem(dto);
    return CoreApiResponse.success(result);
  }

  @Delete('/navigation/:navigationId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: SuccessRo })
  async deleteNavigationItem(
    @Param('navigationId', new ParseIntPipe()) navigationId: number
  ): Promise<CoreApiResponse<SuccessRo>> {
    const result = await this.sourceService.deleteNavigationItem(navigationId);
    return CoreApiResponse.success(result);
  }

  @Patch()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: BaseSourceRO })
  async updatePlan(@Body() dto: SourceUpdateDto): Promise<CoreApiResponse<BaseSourceRO>> {
    const result: BaseSourceRO = await this.sourceService.updateSource(dto);
    return CoreApiResponse.success(result);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: BaseSourceRO })
  async createPlan(@Body() dto: SourceCreateDto): Promise<CoreApiResponse<BaseSourceRO>> {
    const result = await this.sourceService.createSource(dto);
    return CoreApiResponse.success(result);
  }

  @Patch('/bulk')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({ dataRo: UpdateBulkSourceRO })
  async updateBulkSource(@Body() dto: UpdateBulkSourceDto): Promise<CoreApiResponse<UpdateBulkSourceRO>> {
    const result: UpdateBulkSourceRO = await this.sourceService.updateBulkSource(dto);
    return CoreApiResponse.success(result);
  }
}
