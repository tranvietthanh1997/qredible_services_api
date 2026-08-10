/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlFeatureNewEntity } from './PlFeatureNew.entity';
import { PlPlanFeatureSourceRestrictionEntity } from './PlPlanFeatureSourceRestriction.entity';
import { PlSourceEntity } from './PlSource.entity';

@Index('fk_feature_source_feature_id', ['plFeatureId'], {})
@Index('fk_feature_source_source_id', ['plSourceId'], {})
@Entity('pl_feature_source')
export class PlFeatureSourceEntity extends AbstractEntity<PlFeatureSourceEntity> {
  @Column('bigint', { name: 'pl_feature_id' })
  plFeatureId: number;

  @Column('bigint', { name: 'pl_source_id' })
  plSourceId: number;

  @ManyToOne(() => PlFeatureNewEntity, (plFeatureNew) => plFeatureNew.plFeatureSources, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_feature_id', referencedColumnName: 'id' }])
  plFeature: PlFeatureNewEntity;

  @ManyToOne(() => PlSourceEntity, (plSource) => plSource.plFeatureSources, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_source_id', referencedColumnName: 'id' }])
  plSource: PlSourceEntity;

  @OneToMany(
    () => PlPlanFeatureSourceRestrictionEntity,
    (plPlanFeatureSourceRestriction) => plPlanFeatureSourceRestriction.plFeatureSource
  )
  plPlanFeatureSourceRestrictions: PlPlanFeatureSourceRestrictionEntity[];
}
