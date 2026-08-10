/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Logger } from '@nestjs/common';
import { Repository } from 'typeorm';

export class BaseRepository<T> extends Repository<T> {
  protected readonly logger = new Logger(this.constructor.name);
}
