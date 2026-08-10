/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested
} from 'class-validator';

import { FeatureConfigDto } from '~common/dto/FeatureConfig.dto';
import { FeatureStatus } from '~common/enums';

export class FeatureCreateDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  readonly title: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  readonly slug?: string;

  @IsOptional()
  readonly description: string;

  @IsOptional()
  @IsNumber()
  readonly plParentFeatureId: number;

  @IsOptional()
  readonly summary: string;

  @IsOptional()
  @IsNumber()
  readonly subscriptionPrice: number;

  @IsOptional()
  @IsNumber()
  readonly addonPrice: number;

  @IsOptional()
  @IsBoolean()
  readonly listInAddons: boolean;

  @IsOptional()
  @IsEnum(FeatureStatus)
  readonly status: FeatureStatus;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  readonly sourceIds: number[];

  @IsOptional()
  @ValidateNested()
  @Type(() => FeatureConfigDto)
  readonly featureConfig?: FeatureConfigDto;
}
