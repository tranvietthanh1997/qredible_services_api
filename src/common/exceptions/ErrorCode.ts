/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

export type ErrorCodeDescription = {
  name: string;
  code: number;
  message: string;
};

export class ErrorCode {
  // Common
  public static BAD_REQUEST_ERROR: ErrorCodeDescription = {
    name: 'BAD_REQUEST_ERROR',
    code: 400,
    message: 'Bad request.'
  };

  public static UNAUTHORIZED_ERROR: ErrorCodeDescription = {
    name: 'UNAUTHORIZED_ERROR',
    code: 401,
    message: 'Unauthorized error.'
  };

  public static WRONG_CREDENTIALS_ERROR: ErrorCodeDescription = {
    name: 'WRONG_CREDENTIALS_ERROR',
    code: 402,
    message: 'Wrong Credentials.'
  };

  public static ACCESS_DENIED_ERROR: ErrorCodeDescription = {
    name: 'ACCESS_DENIED_ERROR',
    code: 403,
    message: 'Access denied.'
  };

  public static INTERNAL_ERROR: ErrorCodeDescription = {
    name: 'INTERNAL_ERROR',
    code: 500,
    message: 'Internal error.'
  };

  public static ENTITY_NOT_FOUND_ERROR: ErrorCodeDescription = {
    name: 'ENTITY_NOT_FOUND_ERROR',
    code: 1000,
    message: 'Entity not found.'
  };

  public static ENTITY_VALIDATION_ERROR: ErrorCodeDescription = {
    name: 'ENTITY_VALIDATION_ERROR',
    code: 1001,
    message: 'Entity validation error.'
  };

  public static ENTITY_ALREADY_EXISTS_ERROR: ErrorCodeDescription = {
    name: 'ENTITY_ALREADY_EXISTS_ERROR',
    code: 1002,
    message: 'Entity already exists.'
  };

  public static INVALID_PARAM_ERROR: ErrorCodeDescription = {
    name: 'INVALID_PARAM_ERROR',
    code: 1003,
    message: 'Invalid parameters error.'
  };

  public static ACTION_NOT_SUPPORTED_ERROR: ErrorCodeDescription = {
    name: 'ACTION_NOT_SUPPORTED_ERROR',
    code: 1021,
    message: 'Action is not supported.'
  };

  public static FORBIDDEN_ERROR: ErrorCodeDescription = {
    name: 'FORBIDDEN_ERROR',
    code: 1043,
    message: `Forbidden resources.`
  };
}
