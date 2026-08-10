/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { LoggingInterceptor } from '@algoan/nestjs-logging-interceptor';
import { CallHandler, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';

@Injectable()
export class CustomLoggingInterceptor extends LoggingInterceptor {
  private static readonly REGEX_PREFIX = '!regex:';

  private excludePatterns: (string | RegExp)[] = [];

  public setExcludePaths(paths: string[]): void {
    this.excludePatterns = paths.map((pattern) => {
      if (pattern.startsWith(CustomLoggingInterceptor.REGEX_PREFIX)) {
        const regexPattern = pattern.slice(7);
        return new RegExp(regexPattern);
      }
      return pattern;
    });
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req: Request = context.switchToHttp().getRequest();
    const { url } = req;
    const isExcluded = this.excludePatterns.some((pattern) => {
      if (pattern instanceof RegExp) {
        return pattern.test(url);
      }
      return pattern === url;
    });
    if (isExcluded) {
      return next.handle().pipe();
    }

    return super.intercept(context, next);
  }
}
