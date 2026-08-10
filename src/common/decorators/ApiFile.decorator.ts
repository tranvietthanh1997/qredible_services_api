/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { applyDecorators, Type, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { ApiBody, ApiConsumes, ApiExtraModels, getSchemaPath } from '@nestjs/swagger';
import { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

class ApiFileOptions {
  fieldName?: string;
  required?: boolean;
  localOptions?: MulterOptions;
  dto?: Type;
}

export const ApiFile = (options: ApiFileOptions): MethodDecorator => {
  const defaultOptions = { fieldName: 'file', required: false };
  const { fieldName, required, localOptions, dto } = {
    ...defaultOptions,
    ...options
  };
  const uploadSchema: SchemaObject = {
    type: 'object',
    required: required ? [fieldName] : [],
    properties: {
      [fieldName]: {
        type: 'string',
        format: 'binary'
      }
    }
  };
  let bodySchema: SchemaObject;
  const models = [];
  if (dto) {
    bodySchema = {
      allOf: [{ $ref: getSchemaPath(dto) }, uploadSchema]
    };
    models.push(dto);
  } else {
    bodySchema = uploadSchema;
  }

  return applyDecorators(
    UseInterceptors(FileInterceptor(fieldName, localOptions)),
    ApiConsumes('multipart/form-data'),
    ApiExtraModels(...models),
    ApiBody({
      schema: bodySchema
    })
  );
};
