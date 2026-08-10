/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { HttpStatus } from '@nestjs/common';

import { ErrorCode } from '~common/exceptions';
import { Nullable } from '~common/types';

export class ErrorPayload<TData> {
  code?: number;
  status?: string;
  messages?: string[];
  detail?: TData;
  statusCode?: number;
}

export class CoreApiResponse<T> {
  public readonly status: string;

  public readonly code: number;

  public readonly messages: string[];

  public readonly detail: Nullable<T>;

  /**
   *  @deprecated use status code in the response object instead
   */
  public readonly statusCode: number;

  private constructor(status: string, code: number, statusCode: number, messages: string[], detail?: T) {
    this.status = status;
    this.code = code;
    this.statusCode = statusCode;
    this.messages = messages;
    this.detail = detail || null;
  }

  public static success<TData>(detail?: TData, message?: string): CoreApiResponse<TData> {
    const resultCode: number = HttpStatus.OK;
    const resultMessage: string = message || 'Success';
    const status = 'OK';

    return new CoreApiResponse(status, resultCode, resultCode, [resultMessage], detail);
  }

  public static error<TData>({
    code,
    statusCode,
    status,
    messages,
    detail
  }: ErrorPayload<TData>): CoreApiResponse<TData> {
    const resultCode: number = code || ErrorCode.INTERNAL_ERROR.code;
    const resultMessage: string[] = messages || [ErrorCode.INTERNAL_ERROR.message];
    const resultStatus = status || ErrorCode.INTERNAL_ERROR.name;

    return new CoreApiResponse(resultStatus, resultCode, statusCode, resultMessage, detail);
  }
}
