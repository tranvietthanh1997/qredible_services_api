/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

import { PlBusinessTypeMetadataEntity } from './PlBusinessTypeMetadata.entity';
import { PlSegmentBusinessTypeEntity } from './PlSegmentBusinessType.entity';

@Entity('pl_segment')
export class PlSegmentEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: number;

  @Column('varchar', { name: 'name', length: 256 })
  name: string;

  @Column('text', {
    name: 'description',
    nullable: true
  })
  description: string | null;

  @Column('varchar', { name: 'type', length: 1024 })
  type: string;

  @Column({
    name: 'deletable',
    type: 'boolean',
    width: 1,
    default: () => "'1'"
  })
  deletable: boolean;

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

  @OneToMany(() => PlBusinessTypeMetadataEntity, (plBusinessTypeMetadata) => plBusinessTypeMetadata.plSegment)
  plBusinessTypeMetadatas: PlBusinessTypeMetadataEntity[];

  @OneToMany(() => PlSegmentBusinessTypeEntity, (plSegmentBusinessType) => plSegmentBusinessType.plSegment)
  plSegmentBusinessTypes: PlSegmentBusinessTypeEntity[];
}
