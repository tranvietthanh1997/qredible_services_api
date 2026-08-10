import { ApiProperty } from '@nestjs/swagger';

export class BaseFeatureRo {
  @ApiProperty()
  plFeatureId: number;
}
