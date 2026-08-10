/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlFeatureSourceEntity } from './PlFeatureSource.entity';
import { PlPlanFeatureNewEntity } from './PlPlanFeatureNew.entity';
import { FeatureConfigDto } from '~common/dto/FeatureConfig.dto';
import { FeatureStatus } from '~common/enums';
import { ColumnNumericTransformer } from '~common/transformers/ColumnNumeric.transformer';

@Index('fk_feature_parent_feature_id', ['plParentFeatureId'], {})
@Entity('pl_feature_new')
export class PlFeatureNewEntity extends AbstractEntity<PlFeatureNewEntity> {
  @Column('bigint', { name: 'pl_parent_feature_id', nullable: true })
  plParentFeatureId: number | null;

  @Column('varchar', {
    name: 'feature_uuid',
    length: 63,
    default: () => "'uuid()'"
  })
  featureUuid: string;

  @Column('varchar', { name: 'slug', nullable: true, length: 255 })
  slug: string | null;

  @Column('varchar', { name: 'title', length: 511 })
  title: string;

  @Column('varchar', { name: 'description', nullable: true, length: 1023 })
  description: string | null;

  @Column('text', { name: 'summary', nullable: true })
  summary: string | null;

  @Column('decimal', {
    name: 'subscription_price',
    precision: 15,
    scale: 2,
    default: () => "'0.00'",
    transformer: new ColumnNumericTransformer()
  })
  subscriptionPrice: number;

  @Column('decimal', {
    name: 'addon_price',
    precision: 15,
    scale: 2,
    default: () => "'0.00'",
    transformer: new ColumnNumericTransformer()
  })
  addonPrice: number;

  @Column({ name: 'list_in_addons', type: 'boolean', width: 1, default: false })
  listInAddons: boolean;

  @Column('enum', { name: 'status', enum: FeatureStatus })
  status: FeatureStatus;

  @Column('json', { name: 'feature_config', nullable: true })
  featureConfig: FeatureConfigDto | null;

  @ManyToOne(() => PlFeatureNewEntity, (plFeatureNew) => plFeatureNew.plFeatureNews, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_parent_feature_id', referencedColumnName: 'id' }])
  plParentFeature: PlFeatureNewEntity;

  @OneToMany(() => PlFeatureNewEntity, (plFeatureNew) => plFeatureNew.plParentFeature)
  plFeatureNews: PlFeatureNewEntity[];

  @OneToMany(() => PlFeatureSourceEntity, (plFeatureSource) => plFeatureSource.plFeature)
  plFeatureSources: PlFeatureSourceEntity[];

  @OneToMany(() => PlPlanFeatureNewEntity, (plPlanFeatureNew) => plPlanFeatureNew.plFeatureNew)
  plPlanFeatureNews: PlPlanFeatureNewEntity[];
}
