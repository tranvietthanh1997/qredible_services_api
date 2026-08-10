/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, OneToMany } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlBusinessTypeMetadataEntity } from './PlBusinessTypeMetadata.entity';
import { PlSegmentBusinessTypeEntity } from './PlSegmentBusinessType.entity';

@Entity('pl_business_type')
export class PlBusinessTypeEntity extends AbstractEntity<PlBusinessTypeEntity> {
  @Column('varchar', { name: 'name', length: 256 })
  name: string;

  @Column('varchar', { name: 'type', length: 1024 })
  type: string;

  @Column({
    name: 'deletable',
    type: 'boolean',
    width: 1,
    default: () => "'1'"
  })
  deletable: boolean;

  @OneToMany(() => PlBusinessTypeMetadataEntity, (plBusinessTypeMetadata) => plBusinessTypeMetadata.plBusinessType)
  plBusinessTypeMetadatas: PlBusinessTypeMetadataEntity[];

  @OneToMany(() => PlSegmentBusinessTypeEntity, (plSegmentBusinessType) => plSegmentBusinessType.plBusinessType)
  plSegmentBusinessTypes: PlSegmentBusinessTypeEntity[];
}
