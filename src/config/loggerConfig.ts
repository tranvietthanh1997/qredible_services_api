/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import * as config from 'config';

interface LoggerOptions {
  logDir: string;
  logFileName: string;
  logLevel: string;
  logRequestResponse: boolean;
  logRequestResponseExcludePaths: string[];
}

const loggerConfig = config.get('logger');

const loggerConfiguration: LoggerOptions = {
  logDir: loggerConfig.logDir,
  logFileName: loggerConfig.logFileName,
  logLevel: loggerConfig.logLevel,
  logRequestResponse: loggerConfig.logRequestResponse,
  logRequestResponseExcludePaths: loggerConfig.logRequestResponseExcludePaths
};

export = loggerConfiguration;
