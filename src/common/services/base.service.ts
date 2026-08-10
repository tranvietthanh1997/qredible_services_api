/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Logger } from '@nestjs/common';

export class BaseService {
  protected readonly logger = new Logger(this.constructor.name);
}
