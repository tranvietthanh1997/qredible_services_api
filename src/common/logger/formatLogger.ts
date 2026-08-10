/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import safeStringify from 'fast-safe-stringify';
import * as winston from 'winston';

const Colors = {
  info: '\x1b[32m', // FgRed
  error: '\x1b[31m', // FgGreen
  warn: '\x1b[33m', // FgYellow
  verbose: '\x1b[35m', // FgMagenta
  debug: '\x1b[36m' // FgCyan
};

export const formatLogger = (info: winston.Logform.TransformableInfo): string => {
  const { context, level, timestamp, message, stack, trace, ...meta } = info;
  const contextStr = context ? `[${context}]` : '';
  const metaStr = meta && Object.keys(meta).length > 0 ? ` - ${safeStringify(meta)}` : '';

  return `${timestamp} \x1b[33m${contextStr}\x1b[0m ${Colors[level]}${level}: ${message} \x1b[0m${stack ? stack : ''} ${
    trace ? trace : ''
  }${metaStr}`;
};
