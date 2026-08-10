/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';

import { ErrorCode, ApiErrorException } from '~common/exceptions';
import { CoreApiResponse } from '~common/responses';

@Catch()
export class ControllerExceptionFilter implements ExceptionFilter {
  protected readonly logger = new Logger(this.constructor.name);

  catch(error: Error, host: ArgumentsHost): void {
    this.logger.error(`Failed to handle request - ${error.stack ?? error.message}`);
    const response: Response = host.switchToHttp().getResponse<Response>();

    let statusCode = ErrorCode.INTERNAL_ERROR.code;
    let errorResponse: CoreApiResponse<unknown> = CoreApiResponse.error({
      code: statusCode,
      statusCode: statusCode,
      status: error.message
    });

    // Create a chain of responsibility for error handling
    const errorHandlers = [this.handleNestError.bind(this), this.handleCoreException.bind(this)];

    for (const errorHandler of errorHandlers) {
      const result = errorHandler(error, errorResponse, statusCode);
      if (result) {
        statusCode = result.statusCode;
        errorResponse = result.errorResponse;
      }
    }

    response.status(statusCode).json(errorResponse);
  }

  private handleNestError(
    error: Error,
    errorResponse: CoreApiResponse<unknown>,
    statusCode: number
  ): { statusCode: number; errorResponse: CoreApiResponse<unknown> } {
    if (error instanceof HttpException) {
      const response = error.getResponse() as Record<string, unknown>;
      if (response && response.message) {
        if (Array.isArray(response.message)) {
          errorResponse = CoreApiResponse.error({
            code: error.getStatus(),
            statusCode: error.getStatus(),
            status: error.name,
            messages: response.message
          });
        } else {
          errorResponse = CoreApiResponse.error({
            code: error.getStatus(),
            statusCode: error.getStatus(),
            status: error.name,
            messages: [response.message.toString()]
          });
        }
      } else {
        errorResponse = CoreApiResponse.error({
          code: error.getStatus(),
          statusCode: error.getStatus(),
          status: error.message
        });
      }
      statusCode = error.getStatus();
    }

    return { errorResponse, statusCode };
  }

  private handleCoreException(
    error: Error,
    errorResponse: CoreApiResponse<unknown>,
    statusCode: number
  ): { statusCode: number; errorResponse: CoreApiResponse<unknown> } {
    if (error instanceof ApiErrorException) {
      errorResponse = CoreApiResponse.error({
        code: error.code,
        statusCode: error.statusCode,
        status: error.name,
        messages: [error.message],
        detail: error.detail
      });
      statusCode = error.statusCode;
    }

    return { errorResponse, statusCode };
  }
}
