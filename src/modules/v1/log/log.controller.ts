/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Body, Controller, HttpStatus, Patch, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';

import { UpdateLogLevelDto } from './dto/UpdateLogLevel.dto';
import { LogService } from './log.service';
import { BaseController } from '~common/controllers/base.controller';
import { GenericApiResponse } from '~common/responses';
import { CoreApiResponse } from '~common/responses/CoreApiResponse';

@Controller('log')
@ApiTags('Log')
@ApiBearerAuth()
@UsePipes(new ValidationPipe())
export class LogController extends BaseController {
  constructor(private readonly logService: LogService) {
    super();
  }

  @Patch('logLevel')
  @UseGuards(AuthGuard('jwt'))
  @ApiResponse({ status: HttpStatus.CREATED, type: GenericApiResponse })
  @ApiBearerAuth()
  setLogLevel(@Body() { logLevel }: UpdateLogLevelDto): CoreApiResponse<void> {
    this.logService.setLogLevel(logLevel);

    return CoreApiResponse.success();
  }
}
