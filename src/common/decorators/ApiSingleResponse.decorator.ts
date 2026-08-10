/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { applyDecorators, HttpStatus, Type } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';

import { GenericApiResponse } from '~common/responses/GenericApiResponse';

export const ApiSingleResponse = <DataRO extends Type<unknown>>(input: {
  dataRo: DataRO | [DataRO];
  httpCode?: number;
}): MethodDecorator => {
  const { dataRo, httpCode } = input;
  let modelRo: DataRO;
  const models = [];
  let properties = {};
  if (Array.isArray(dataRo)) {
    modelRo = dataRo[0];
    properties = {
      detail: {
        type: 'array',
        items: {
          $ref: getSchemaPath(modelRo)
        }
      }
    };
  } else {
    modelRo = dataRo;

    properties = {
      detail: {
        $ref: getSchemaPath(modelRo)
      }
    };
  }
  models.push(modelRo);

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
            properties: properties
          }
        ]
      }
    })
  );
};
