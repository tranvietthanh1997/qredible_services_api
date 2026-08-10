/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, ManyToOne, OneToOne } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlFeatureNewEntity } from './PlFeatureNew.entity';
import { PlPlanEntity } from './PlPlan.entity';
import { PlPlanFeatureRestrictionEntity } from './PlPlanFeatureRestriction.entity';

@Index('fk_plan_feature_feature_id', ['plFeatureId'], {})
@Index('fk_plan_feature_plan_id', ['plPlanId'], {})
@Entity('pl_plan_feature_new')
export class PlPlanFeatureNewEntity extends AbstractEntity<PlPlanFeatureNewEntity> {
  @Column('bigint', { name: 'pl_plan_id' })
  plPlanId: number;

  @Column('bigint', { name: 'pl_feature_id' })
  plFeatureId: number;

  @Column({
    type: 'boolean',
    name: 'is_focus_feature',
    width: 1,
    default: false
  })
  isFocusFeature: boolean;

  @ManyToOne(() => PlFeatureNewEntity, (plFeatureNew) => plFeatureNew.plPlanFeatureNews, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_feature_id', referencedColumnName: 'id' }])
  plFeatureNew: PlFeatureNewEntity;

  @ManyToOne(() => PlPlanEntity, (plPlan) => plPlan.plPlanFeatureNews, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_plan_id', referencedColumnName: 'id' }])
  plPlan: PlPlanEntity;

  @OneToOne(() => PlPlanFeatureRestrictionEntity, (plPlanFeatureRestriction) => plPlanFeatureRestriction.plPlanFeature)
  plPlanFeatureRestriction: PlPlanFeatureRestrictionEntity;
}
