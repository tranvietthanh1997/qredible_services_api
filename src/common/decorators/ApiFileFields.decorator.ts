/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { applyDecorators, Type, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { MulterField, MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { ApiBody, ApiConsumes, ApiExtraModels, getSchemaPath } from '@nestjs/swagger';
import { ReferenceObject, SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

export type UploadFields = MulterField & { required?: boolean };

class ApiFileFieldsOptions {
  uploadFields: UploadFields[];
  dto?: Type;
  localOptions?: MulterOptions;
}

export const ApiFileFields = ({ uploadFields, localOptions, dto }: ApiFileFieldsOptions): MethodDecorator => {
  const bodyProperties: Record<string, SchemaObject | ReferenceObject> = Object.assign(
    {},
    ...uploadFields.map((field) => {
      return { [field.name]: { type: 'string', format: 'binary' } };
    })
  );
  const uploadSchema: SchemaObject = {
    type: 'object',
    properties: bodyProperties,
    required: uploadFields.filter((f) => f.required).map((f) => f.name)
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
  const apiBody = ApiBody({
    schema: bodySchema
  });

  return applyDecorators(
    UseInterceptors(FileFieldsInterceptor(uploadFields, localOptions)),
    ApiConsumes('multipart/form-data'),
    ApiExtraModels(...models),
    apiBody
  );
};
