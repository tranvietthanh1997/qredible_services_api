/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';

import { PlNavigationItemEntity } from './PlNavigationItem.entity';
import { PlSourceEntity } from './PlSource.entity';

@Index('fk_pl_source_navigation_item_navigation_item_id', ['plNavigationItemId'], {})
@Index('fk_pl_source_navigation_item_source_id', ['plSourceId'], {})
@Entity('pl_source_navigation_item', { schema: 'qredible_platform' })
export class PlSourceNavigationItemEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: number;

  @Column('bigint', { name: 'pl_source_id' })
  plSourceId: number;

  @Column('bigint', { name: 'pl_navigation_item_id' })
  plNavigationItemId: number;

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

  @ManyToOne(() => PlNavigationItemEntity, (plNavigationItem) => plNavigationItem.plSourceNavigationItems, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_navigation_item_id', referencedColumnName: 'id' }])
  plNavigationItem: PlNavigationItemEntity;

  @ManyToOne(() => PlSourceEntity, (plSource) => plSource.plSourceNavigationItems, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_source_id', referencedColumnName: 'id' }])
  plSource: PlSourceEntity;
}
