/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { applyDecorators, Type, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { ApiBody, ApiConsumes, ApiExtraModels, getSchemaPath } from '@nestjs/swagger';
import { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

export class ApiFilesOptions {
  fieldName?: string;
  required?: boolean;
  maxCount?: number;
  localOptions?: MulterOptions;
  dto?: Type;
}

export function ApiFiles(options: ApiFilesOptions): MethodDecorator {
  const defaultOptions = { fieldName: 'files', required: false, maxCount: 10 };
  const { fieldName, required, maxCount, localOptions, dto } = {
    ...defaultOptions,
    ...options
  };
  const uploadSchema = {
    type: 'object',
    required: required ? [fieldName] : [],
    properties: {
      [fieldName]: {
        type: 'array',
        items: {
          type: 'string',
          format: 'binary'
        }
      }
    }
  };
  let bodySchema: SchemaObject;
  const models = [];
  if (dto) {
    bodySchema = { allOf: [{ $ref: getSchemaPath(dto) }, uploadSchema] };
    models.push(dto);
  } else {
    bodySchema = uploadSchema;
  }

  return applyDecorators(
    UseInterceptors(FilesInterceptor(fieldName, maxCount, localOptions)),
    ApiConsumes('multipart/form-data'),
    ApiExtraModels(...models),
    ApiBody({
      schema: bodySchema
    })
  );
}
