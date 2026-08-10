/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlBusinessTypeEntity } from './PlBusinessType.entity';
import { PlSegmentEntity } from './PlSegment.entity';

@Index('pk_pl_business_type_metadata_segment_id', ['plSegmentId'], {})
@Index('pk_pl_plbusiness_type_metadata_business_type_id', ['plBusinessTypeId'], {})
@Entity('pl_business_type_metadata')
export class PlBusinessTypeMetadataEntity extends AbstractEntity<PlBusinessTypeMetadataEntity> {
  @Column('bigint', { name: 'pl_segment_id' })
  plSegmentId: number;

  @Column('bigint', { name: 'pl_business_type_id' })
  plBusinessTypeId: number;

  @Column('varchar', { name: 'member_prefix', length: 64 })
  memberPrefix: string;

  @ManyToOne(() => PlSegmentEntity, (segment) => segment.plBusinessTypeMetadatas, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'pl_segment_id', referencedColumnName: 'id' }])
  plSegment: PlSegmentEntity;

  @ManyToOne(() => PlBusinessTypeEntity, (businessType) => businessType.plBusinessTypeMetadatas, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'pl_business_type_id', referencedColumnName: 'id' }])
  plBusinessType: PlBusinessTypeEntity;
}
