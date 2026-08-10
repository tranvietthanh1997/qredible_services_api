/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { Request } from 'express';

import { UserAuthDto } from './dto';
import { RoleRO, TokenRO } from './ro';
import { UserRo } from '../user/ro';
import { UserService } from '../user/User.service';
import { AcUserRoleEntity } from '~common/entities/AcUserRole.entity';
import { UserEntity } from '~common/entities/User.entity';
import { Role, System } from '~common/enums';
import { ApiErrorException, ErrorCode } from '~common/exceptions';
import { DateUtil } from '~common/helpers';
import { AcRoleRepository } from '~common/repositories/AcRole.repository';
import { UserRepository } from '~common/repositories/User.repository';
import { BaseService } from '~common/services';
import { ConfigManager } from '~config/ConfigManager';

export interface AuthRequest extends Request {
  user: UserEntity;
}

@Injectable()
export class AuthService extends BaseService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly acRoleRepository: AcRoleRepository,
    private readonly jwtService: JwtService,
    private readonly userService: UserService
  ) {
    super();
  }

  public async getUserFromAccessToken(token: string): Promise<UserEntity> {
    const verifiedJWt = this.jwtService.verify(token, {
      secret: ConfigManager.getJwtSecretKey()
    });

    if (!verifiedJWt) {
      return undefined;
    }

    return this.userService.getUserByField('id', verifiedJWt.id);
  }

  async generateAccessToken(userId: number, email: string): Promise<TokenRO> {
    const userEntity = await this.userRepository.findOneByIdWithRoleRelations(userId);
    const currentTime = new Date();
    const passwordOldInDays = DateUtil.daysDiffAsInt(userEntity.changePasswordAt, currentTime);
    const accessToken: string = this.jwtService.sign({
      id: userId,
      email: email
    });
    let roles: RoleRO[] = [];
    const acUserRoles: AcUserRoleEntity[] = userEntity.acUserRoles;
    if (acUserRoles?.length > 0) {
      roles = acUserRoles.map((acUserRole) => {
        return {
          acRoleId: acUserRole.role.id,
          name: acUserRole.role.name
        };
      });
    }
    return {
      accessToken,
      passwordOldInDays,
      roles
    };
  }

  async validateUser(loginUserDto: UserAuthDto): Promise<UserEntity> {
    const user = await this.userRepository.findUserWithAcUserRole(loginUserDto.email);
    this.logger.log(`Hash input password:${await argon2.hash(loginUserDto.password)}`);
    if (user) {
      await this.validateSuperAdminUser(loginUserDto, user);

      const isPasswordMatched = await argon2.verify(user.passwordHash, loginUserDto.password);

      if (isPasswordMatched) {
        return user;
      }
    }

    throw ApiErrorException.new({
      code: ErrorCode.WRONG_CREDENTIALS_ERROR,
      statusCode: HttpStatus.UNAUTHORIZED,
      detail: { email: loginUserDto.email, password: '***' }
    });
  }

  async getUserDetail(user: UserEntity): Promise<UserRo> {
    const userRos = await this.userService.getUsers([user.id]);

    return userRos[0];
  }

  private async validateSuperAdminUser(loginUserDto: UserAuthDto, user: UserEntity): Promise<void> {
    const superAdminUserRole = await this.acRoleRepository.findOneByNameAndSystem(Role.SUPER_ADMIN, System.Q_PLATFORM);
    const hasSuperAdminRole =
      user.acUserRoles.findIndex((acUserRole) => acUserRole.roleId === superAdminUserRole.id) > -1;

    if (!hasSuperAdminRole) {
      throw ApiErrorException.new({
        code: ErrorCode.ACCESS_DENIED_ERROR,
        statusCode: HttpStatus.UNAUTHORIZED,
        detail: { email: loginUserDto.email, password: '***' },
        overrideMessage: 'Only super admin can access this source. Access denied!'
      });
    }
  }
}
