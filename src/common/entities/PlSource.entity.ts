/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, OneToMany, OneToOne } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlFeatureSourceEntity } from './PlFeatureSource.entity';
import { PlS3ResourceEntity } from './PlS3Resource.entity';
import { PlSourceNavigationItemEntity } from './PlSourceNavigationItem.entity';
import { SourceStatus } from '~common/enums';
import { MenuType } from '~common/enums/MenuType.enum';

@Index('fk_source_screenshot_s3_resource_id', ['plScreenshotS3ResourceId'], {})
@Entity('pl_source')
export class PlSourceEntity extends AbstractEntity<PlSourceEntity> {
  @Column('bigint', { name: 'pl_screenshot_s3_resource_id' })
  plScreenshotS3ResourceId: number;

  @Column('varchar', { name: 'title', length: 511 })
  title: string;

  @Column('varchar', { name: 'description', nullable: true, length: 1023 })
  description: string | null;

  @Column('enum', { name: 'menu', enum: MenuType })
  menu: MenuType;

  @Column('varchar', { name: 'element_identity', length: 255 })
  elementIdentity: string;

  @Column('enum', { name: 'status', enum: SourceStatus })
  status: SourceStatus;

  @OneToMany(() => PlFeatureSourceEntity, (plFeatureSource) => plFeatureSource.plSource)
  plFeatureSources: PlFeatureSourceEntity[];

  @OneToOne(() => PlS3ResourceEntity, (plS3Resource) => plS3Resource.plSource, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'pl_screenshot_s3_resource_id', referencedColumnName: 'id' }])
  plScreenshotS3Resource: PlS3ResourceEntity;

  @OneToMany(() => PlSourceNavigationItemEntity, (plSourceNavigationItem) => plSourceNavigationItem.plSource)
  plSourceNavigationItems: PlSourceNavigationItemEntity[];
}
