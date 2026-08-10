/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

import { PlSourceNavigationItemEntity } from './PlSourceNavigationItem.entity';

@Entity('pl_navigation_item', { schema: 'qredible_platform' })
export class PlNavigationItemEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: number;

  @Column('varchar', { name: 'name', length: 256 })
  name: string;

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

  @OneToMany(() => PlSourceNavigationItemEntity, (plSourceNavigationItem) => plSourceNavigationItem.plNavigationItem)
  plSourceNavigationItems: PlSourceNavigationItemEntity[];
}
