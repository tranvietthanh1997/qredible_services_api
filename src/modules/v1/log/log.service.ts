/*
 * Copyright (c) 2025, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Inject, Injectable } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

import { BaseService } from '~common/services/base.service';

@Injectable()
export class LogService extends BaseService {
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly winstonLogger: Logger) {
    super();
  }

  setLogLevel(logLevel: string): void {
    this.winstonLogger.transports.forEach((transport) => {
      transport.level = logLevel;
    });
  }
}
