/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

import { ResourceRo } from '~common/ro';

export class S3ResourceRo extends ResourceRo {
  @ApiProperty()
  resourceId: number;
}
