/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { DynamicModule, INestApplication, Logger, ValidationPipe, ValueProvider } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { useContainer } from 'class-validator';
import * as config from 'config';
import { utilities as nestWinstonModuleUtilities, WinstonModule } from 'nest-winston';
import * as winston from 'winston';

import { OpenAPI } from '../generated';
import * as loggerConfiguration from '~config/loggerConfig';
import { AppModule } from '~modules/app.module';
import { RedisIoAdapter } from '~modules/v1/communication/Communication.adapter';

interface AppConfig {
  additionalModules?: DynamicModule[];
  overrideProviders?: ValueProvider[];
}

export class AppFactory {
  private constructor(
    private readonly appInstance: INestApplication,
    private readonly appModule: TestingModule
  ) {}

  get instance(): INestApplication {
    return this.appInstance;
  }

  get module(): TestingModule {
    return this.appModule;
  }

  static async new(appConfig?: AppConfig): Promise<AppFactory> {
    const moduleBuilder = Test.createTestingModule({
      imports: [
        AppModule,
        WinstonModule.forRoot({
          transports: [
            new winston.transports.Console({
              format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.ms(),
                nestWinstonModuleUtilities.format.nestLike('Test', {
                  prettyPrint: true
                })
              ),
              level: loggerConfiguration.logLevel
            })
          ]
        }),
        ...(appConfig?.additionalModules ?? [])
      ]
    });

    // moduleBuilder.overrideGuard(AuthGuard('jwt')).useValue({
    //   canActivate: (_context: ExecutionContext) => {
    //     return true;
    //   }
    // });

    if (appConfig?.overrideProviders) {
      for (const provider of appConfig.overrideProviders) {
        moduleBuilder.overrideProvider(provider.provide).useValue(provider.useValue);
      }
    }

    const module = await moduleBuilder.compile();

    const logger = new Logger('Test');
    const app = module.createNestApplication();
    app.useLogger(logger);
    app.setGlobalPrefix('api');

    const redisIoAdapter = new RedisIoAdapter(app);
    await redisIoAdapter.connectToRedis();
    app.useWebSocketAdapter(redisIoAdapter);

    useContainer(app.select(AppModule), {
      fallbackOnErrors: true
    });

    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        skipMissingProperties: false
      })
    );

    await app.init();

    const serverConfig = config.get('server');
    const port = serverConfig.port;
    await app.listen(port);

    OpenAPI.BASE = `http://localhost:${port}`;

    console.log(`Application start at: ${OpenAPI.BASE}`);

    return new AppFactory(app, module);
  }

  async close(): Promise<void> {
    if (this.appInstance) await this.appInstance.close();
  }

  getWsUrl(): string {
    return `${OpenAPI.BASE}/${config.get('server.websocketNamespace')}`;
  }
}
