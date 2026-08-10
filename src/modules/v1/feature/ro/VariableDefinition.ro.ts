/*
 * Copyright (c) 2026, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { VariableDataType } from '~common/enums';

/**
 * A code-defined variable the Feature Builder renders read-only in the Variables
 * tab. Returned by `GET /v1/features/variables` and embedded as
 * `variableRegistry` on the feature detail response.
 */
export class VariableDefinitionRo {
  @ApiProperty()
  readonly code: string;

  @ApiProperty()
  readonly title: string;

  /**
   * Default description for the Variables tab / Limiting-Factor rows. Resolved with the
   * feature's title when embedded as `variableRegistry` on a feature response; the global
   * `GET /v1/features/variables` returns the raw template with `{featureTitle}` unresolved.
   */
  @ApiProperty()
  readonly defaultDescription: string;

  @ApiProperty({ enum: VariableDataType })
  readonly dataType: VariableDataType;

  @ApiPropertyOptional({ nullable: true })
  readonly default: number | null;

  @ApiPropertyOptional({ type: [Number] })
  readonly defaultTiers?: (number | null)[];

  @ApiPropertyOptional()
  readonly readOnly?: boolean;
}
