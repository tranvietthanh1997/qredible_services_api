/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as config from 'config';
import * as fs from 'fs';

import { GenericApiResponse } from '~common/responses';
import { AppModule } from '~modules/app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  // app.enableVersioning({
  //   type: VersioningType.URI,
  //   defaultVersion: ['1']
  // });

  const apiConfig = config.get('app');

  const swaggerConfig = new DocumentBuilder()
    .setTitle(apiConfig.name)
    .setDescription(apiConfig.description)
    .setVersion(apiConfig.version)
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig, {
    extraModels: [GenericApiResponse]
  });
  fs.writeFileSync('test/generated-open-api.json', JSON.stringify(document, null, 2));
}
bootstrap().then(() => {
  console.log('Generated');
  process.exit(0);
});
