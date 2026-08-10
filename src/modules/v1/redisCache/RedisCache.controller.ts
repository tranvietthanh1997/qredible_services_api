/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Body, Controller, HttpStatus, Post, Req, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

import { ClearCacheDto } from './dto';
import { RedisCacheService } from './RedisCache.service';
import { CacheListingRo } from './ro';
import { BaseController } from '~common/controllers';
import { ApiSingleResponse } from '~common/decorators';
import { CoreApiResponse, GenericApiResponse } from '~common/responses';

@Controller({ path: 'cache', version: '1' })
@ApiTags('v1/cache')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class RedisCacheController extends BaseController {
  constructor(private readonly redisCacheService: RedisCacheService) {
    super();
  }

  @Post('cacheListing')
  @UsePipes(new ValidationPipe())
  @ApiSingleResponse({ dataRo: CacheListingRo })
  async cacheListing(): Promise<CoreApiResponse<CacheListingRo>> {
    const caches: string[] = await this.redisCacheService.getAllDisplayedCaches();
    return CoreApiResponse.success({ caches });
  }

  @Post('clearCache')
  @UsePipes(new ValidationPipe())
  @ApiResponse({ status: HttpStatus.OK, type: GenericApiResponse })
  async clearCache(@Req() req: Request, @Body() dto: ClearCacheDto): Promise<CoreApiResponse<void>> {
    await this.redisCacheService.clearCache(dto);
    this.logger.log(`Clear cache [cacheNames=${dto?.cacheNames}] successfully.`);
    return CoreApiResponse.success();
  }
}
