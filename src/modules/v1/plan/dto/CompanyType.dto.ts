/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { IsArray, IsNotEmpty, IsNumber } from 'class-validator';

export class CompanyTypeDto {
  @IsNotEmpty()
  @IsNumber()
  readonly plSegmentId: number;

  @IsNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  readonly plBusinessTypeIds: number[];
}
