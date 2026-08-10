/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

export abstract class GenericApiResponse {
  @ApiProperty({ type: 'string' })
  status: string;

  /**
   *  @deprecated use status code in response instead
   */
  @ApiProperty({ type: 'number' })
  statusCode: number;

  @ApiProperty({ type: 'number' })
  code: number;

  @ApiProperty({ type: 'array', items: { type: 'string' } })
  messages: string[];

  detail: unknown;
}
