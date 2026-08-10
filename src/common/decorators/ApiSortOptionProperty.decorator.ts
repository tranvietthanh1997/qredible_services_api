/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional, ApiPropertyOptions } from '@nestjs/swagger';

import { SortOption } from '~common/dto/SortOption.dto';

export const ApiSortOptionProperty = (dataRo: string[], required = false): PropertyDecorator => {
  const options: ApiPropertyOptions = {
    type: () => SortOption,
    properties: {
      sortProperty: {
        type: 'string',
        enum: [...dataRo]
      }
    }
  };
  return applyDecorators(required ? ApiProperty(options) : ApiPropertyOptional(options));
};
