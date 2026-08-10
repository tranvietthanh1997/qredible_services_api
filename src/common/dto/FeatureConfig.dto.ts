/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested
} from 'class-validator';

import { IsNumberOrNull } from '~common/decorators';

export class TriggerThresholdDto {
  @ApiPropertyOptional({ enum: ['>='] })
  @IsNotEmpty()
  @IsString()
  @IsIn(['>='])
  readonly operator: string;

  /** Relative variant: `>= factor × ofVariableCode`. */
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  readonly factor?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  readonly ofVariableCode?: string;

  /** Absolute variant: `>= value`. */
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  readonly value?: number;
}

export class TriggerDto {
  @ApiPropertyOptional()
  @IsNotEmpty()
  @IsString()
  readonly title: string;

  @ApiPropertyOptional()
  @IsNotEmpty()
  @IsString()
  readonly watchVariableCode: string;

  @ApiPropertyOptional({ type: TriggerThresholdDto })
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => TriggerThresholdDto)
  readonly threshold: TriggerThresholdDto;

  @ApiPropertyOptional()
  @IsNotEmpty()
  @IsString()
  readonly messageTemplate: string;
}

export class LimitingFactorDto {
  @ApiPropertyOptional()
  @IsNotEmpty()
  @IsString()
  readonly variableCode: string;

  @ApiPropertyOptional()
  @IsNotEmpty()
  @IsString()
  readonly title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  readonly description?: string;

  /** One entry per capacity-tier chip; `null` = Unlimited (∞). At least one tier. */
  @ApiPropertyOptional({ type: [Number] })
  @IsArray()
  @ArrayNotEmpty()
  @IsNumberOrNull({ each: true })
  readonly capacityTiers: (number | null)[];
}

export class FeatureConfigDto {
  @ApiPropertyOptional({ type: [LimitingFactorDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LimitingFactorDto)
  readonly limitingFactors?: LimitingFactorDto[];

  @ApiPropertyOptional({ type: [TriggerDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TriggerDto)
  readonly triggers?: TriggerDto[];
}
