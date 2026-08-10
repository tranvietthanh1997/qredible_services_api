/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import * as config from 'config';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { UserEntity } from '~common/entities/User.entity';
import { System } from '~common/enums/System.enum';
import { UserRepository } from '~common/repositories/User.repository';

export interface JwtPayload {
  userId: number;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(this.constructor.name);

  constructor(private readonly userRepository: UserRepository) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET || config.get('jwt.secret')
    });
  }

  async validate(payload: JwtPayload): Promise<UserEntity> {
    this.logger.log(`Start validate user [payload=${JSON.stringify(payload)}]`);
    const { email } = payload;
    const user = await this.userRepository.findOne({
      where: {
        email: email,
        system: System.Q_PLATFORM,
        delete: false
      }
    });
    if (!user) {
      throw new UnauthorizedException('Invalid access token');
    }
    return user;
  }
}
