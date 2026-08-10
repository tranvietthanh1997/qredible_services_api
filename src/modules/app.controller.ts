/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Controller, Get, Header } from '@nestjs/common';

@Controller()
export class MainController {
  @Get()
  getInfo(): string {
    return 'Qredible Services API';
  }

  @Get('robots.txt')
  @Header('content-type', 'text/plain')
  robotsTxt(): string {
    return 'User-agent: *\nDisallow: /';
  }
}
