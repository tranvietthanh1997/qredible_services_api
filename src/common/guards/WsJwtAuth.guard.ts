/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';

import { AuthService } from '~modules/v1/auth/Auth.service';

@Injectable()
export class WsJwtAuthGuard implements CanActivate {
  private readonly logger = new Logger(this.constructor.name);

  constructor(private authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const handshake = context.switchToWs().getClient().handshake;
    try {
      const authorization: string = handshake.auth.token || handshake.headers.authorization;

      if (!authorization) {
        return false;
      }

      const accessToken = authorization.includes(' ') ? authorization.split(' ')[1] : authorization;
      const user = await this.authService.getUserFromAccessToken(accessToken);
      if (user) {
        return true;
      }
      return false;
    } catch (ex) {
      this.logger.error(ex);
      return false;
    }
  }
}
