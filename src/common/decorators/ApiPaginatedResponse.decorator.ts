/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Type, applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';

import { GenericApiResponse } from '~common/responses/GenericApiResponse';
import { ListingRo } from '~common/ro/Listing';

export const ApiPaginatedResponse = <DataRO extends Type<unknown>, CustomListingRO extends Type<unknown>>(input: {
  dataRo: DataRO;
  customListingRo?: CustomListingRO;
  httpCode?: number;
}): MethodDecorator => {
  const { dataRo, customListingRo, httpCode } = input;
  const models: Type[] = [ListingRo, dataRo];
  if (customListingRo) {
    models.push(customListingRo);
  }
  return applyDecorators(
    ApiExtraModels(...models),
    ApiResponse({
      status: httpCode ?? HttpStatus.OK,
      schema: {
        allOf: [
          { $ref: getSchemaPath(GenericApiResponse) },
          {
            type: 'object',
            required: ['detail'],
            properties: {
              detail: {
                allOf: [
                  {
                    $ref: customListingRo ? getSchemaPath(customListingRo) : getSchemaPath(ListingRo)
                  },
                  {
                    type: 'object',
                    required: ['items'],
                    properties: {
                      items: {
                        type: 'array',
                        items: { $ref: getSchemaPath(dataRo) }
                      }
                    }
                  }
                ]
              }
            }
          }
        ]
      }
    })
  );
};
