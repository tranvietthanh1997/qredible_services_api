/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlFeatureSourceEntity } from './PlFeatureSource.entity';
import { PlPlanFeatureRestrictionEntity } from './PlPlanFeatureRestriction.entity';

@Index('fk_plan_feature_source_restriction_feature_source_id', ['plFeatureSourceId'], {})
@Index('fk_plan_feature_source_restriction_plan_feature_restriction_id', ['plPlanFeatureRestrictionId'], {})
@Entity('pl_plan_feature_source_restriction', {
  schema: 'qredible_platform_rtq'
})
export class PlPlanFeatureSourceRestrictionEntity extends AbstractEntity<PlPlanFeatureSourceRestrictionEntity> {
  @Column('bigint', { name: 'pl_plan_feature_restriction_id' })
  plPlanFeatureRestrictionId: number;

  @Column('bigint', { name: 'pl_feature_source_id' })
  plFeatureSourceId: number;

  @ManyToOne(() => PlFeatureSourceEntity, (plFeatureSource) => plFeatureSource.plPlanFeatureSourceRestrictions, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_feature_source_id', referencedColumnName: 'id' }])
  plFeatureSource: PlFeatureSourceEntity;

  @ManyToOne(
    () => PlPlanFeatureRestrictionEntity,
    (plPlanFeatureRestriction) => plPlanFeatureRestriction.plPlanFeatureSourceRestrictions,
    { onDelete: 'NO ACTION', onUpdate: 'NO ACTION' }
  )
  @JoinColumn([{ name: 'pl_plan_feature_restriction_id', referencedColumnName: 'id' }])
  plPlanFeatureRestriction: PlPlanFeatureRestrictionEntity;
}
