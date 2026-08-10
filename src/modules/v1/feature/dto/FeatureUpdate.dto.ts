import { PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

import { FeatureCreateDto } from '.';

export class FeatureUpdateDto extends PartialType(FeatureCreateDto) {
  @IsNotEmpty()
  @IsNumber()
  readonly plFeatureId: number;
}
