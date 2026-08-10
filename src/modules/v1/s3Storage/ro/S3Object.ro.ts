/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';
import { S3 } from 'aws-sdk';

import { DocumentExtension } from '~common/enums';

export class S3ObjectRo {
  @ApiProperty()
  data: S3.Body;
  @ApiProperty()
  fileName: string;
  @ApiProperty()
  ext: DocumentExtension;
}
