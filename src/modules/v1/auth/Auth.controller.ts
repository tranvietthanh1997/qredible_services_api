/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Body, Controller, Get, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AuthService } from './Auth.service';
import { UserAuthDto } from './dto';
import { TokenRO } from './ro';
import { UserRo } from '../user/ro';
import { BaseController } from '~common/controllers';
import { ApiSingleResponse, CurrentUser } from '~common/decorators';
import { UserEntity } from '~common/entities/User.entity';
import { JwtAuthGuard } from '~common/guards/JwtAuth.guard';
import { CoreApiResponse, GenericApiResponse } from '~common/responses';

@ApiTags('v1/auth')
@Controller({
  path: 'auth',
  version: '1'
})
export class AuthController extends BaseController {
  constructor(private readonly authService: AuthService) {
    super();
  }

  @Post('/login')
  @ApiResponse({ status: HttpStatus.CREATED, type: TokenRO })
  async login(@Body() loginUserDto: UserAuthDto): Promise<GenericApiResponse | TokenRO> {
    this.logger.log('User login', {
      email: loginUserDto.email,
      password: '***'
    });
    const validUser = await this.authService.validateUser(loginUserDto);
    return this.authService.generateAccessToken(validUser.id, validUser.email);
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiSingleResponse({
    dataRo: UserRo
  })
  async me(@CurrentUser() user: UserEntity): Promise<CoreApiResponse<UserRo>> {
    const ro = await this.authService.getUserDetail(user);
    return CoreApiResponse.success(ro);
  }
}
