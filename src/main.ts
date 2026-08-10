/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ClassSerializerInterceptor, Logger, NestInterceptor, RequestMethod, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { ExpressAdapter, NestExpressApplication } from '@nestjs/platform-express';
import { useContainer } from 'class-validator';
import * as compression from 'compression';
import * as config from 'config';
import * as cookieParser from 'cookie-parser';
import * as express from 'express';
import helmet from 'helmet';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

import { setupSwagger } from './common/swagger';
import { AppModule } from './modules/app.module';
import { CustomLoggingInterceptor } from '~common/interceptors/CustomLogging.interceptor';
import * as loggerConfiguration from '~config/loggerConfig';

export async function bootstrap(): Promise<NestExpressApplication> {
  const logger = new Logger('bootstrap');
  const serverConfig = config.get('server');
  const app = await NestFactory.create<NestExpressApplication>(AppModule, new ExpressAdapter());
  app.setGlobalPrefix('api', {
    exclude: [{ path: 'robots.txt', method: RequestMethod.GET }]
  }); // app.enableVersioning({
  //   type: VersioningType.URI,
  //   defaultVersion: ['1']
  // });

  if (process.env.NODE_ENV === 'dev') {
    app.enableCors({
      origin: true,
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      credentials: true
    });
    setupSwagger(app);
  } else {
    app.enableCors({
      origin: true,
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      credentials: true
    });
    // app.enableCors({
    //   origin: serverConfig.origin,
    //   credentials: true
    // });
    // logger.log(`Accepting request only from: ${serverConfig.origin}`);
  }

  app.use(
    express.json({
      limit: serverConfig.requestJsonLimit,
      type: [
        'application/json',
        'text/plain' // AWS sends this content-type for its messages/notifications
      ]
    })
  );
  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser());
  app.use(helmet());
  app.use(compression());

  const interceptors: NestInterceptor[] = [];
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  if (loggerConfiguration.logRequestResponse) {
    const excludePaths = loggerConfiguration.logRequestResponseExcludePaths;
    const loggingInterceptor = new CustomLoggingInterceptor();
    loggingInterceptor.setExcludePaths(excludePaths);
    interceptors.push(loggingInterceptor);
  }
  const reflector = app.get(Reflector);
  interceptors.push(new ClassSerializerInterceptor(reflector));
  app.useGlobalInterceptors(...interceptors);

  // app.enable('trust proxy') //only if behind reverse proxy e. g. nginx
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      skipMissingProperties: false
    })
  );

  useContainer(app.select(AppModule), { fallbackOnErrors: true });
  const port = serverConfig.port;
  await app.listen(port);
  logger.log(`Application listening in port: ${port}`);

  return app;
}

void bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
