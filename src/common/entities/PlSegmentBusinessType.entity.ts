/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';

import { PlBusinessTypeEntity } from './PlBusinessType.entity';
import { PlPlanSegmentBusinessTypeEntity } from './PlPlanSegmentBusinessType.entity';
import { PlSegmentEntity } from './PlSegment.entity';

@Index('fk_pl_segment_business_type_pl_segment_id', ['plSegmentId'], {})
@Index('fk_pl_segment_business_type_pl_business_type_id', ['plBusinessTypeId'], {})
@Entity('pl_segment_business_type')
export class PlSegmentBusinessTypeEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: number;

  @Column('bigint', { name: 'pl_segment_id' })
  plSegmentId: number;

  @Column('bigint', { name: 'pl_business_type_id' })
  plBusinessTypeId: number;

  @Column('text', {
    name: 'description',
    nullable: true
  })
  description: string | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)'
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    nullable: true
  })
  updatedAt: Date | null;

  @ManyToOne(() => PlSegmentEntity, (segment) => segment.plSegmentBusinessTypes, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'pl_segment_id', referencedColumnName: 'id' }])
  plSegment: PlSegmentEntity;

  @ManyToOne(() => PlBusinessTypeEntity, (businessType) => businessType.plSegmentBusinessTypes, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'pl_business_type_id', referencedColumnName: 'id' }])
  plBusinessType: PlBusinessTypeEntity;

  @OneToMany(
    () => PlPlanSegmentBusinessTypeEntity,
    (plPlanSegmentBusinessType) => plPlanSegmentBusinessType.plSegmentBusinessType
  )
  plPlanSegmentBusinessTypes: PlPlanSegmentBusinessTypeEntity[];
}
