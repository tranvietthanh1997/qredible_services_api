/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { INestApplication, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder, SwaggerCustomOptions } from '@nestjs/swagger';
import * as config from 'config';

import { GenericApiResponse } from '~common/responses';

export const setupSwagger = (app: INestApplication): void => {
  const apiConfig = config.get('app');

  const swaggerConfig = new DocumentBuilder()
    .setTitle(apiConfig.name)
    .setDescription(apiConfig.description)
    .setVersion(apiConfig.version)
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
    .build();
  const customOptions: SwaggerCustomOptions = {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'method',
      extraModels: [GenericApiResponse]
    },
    customSiteTitle: apiConfig.description
  };
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api-docs', app, document, customOptions);

  const logger = new Logger('Documentation');
  logger.log(`API Documentation is avaible at "${apiConfig.appUrl}/api-docs"`);
};
