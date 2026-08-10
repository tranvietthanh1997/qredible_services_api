/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, OneToMany, OneToOne } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlPlanFeatureNewEntity } from './PlPlanFeatureNew.entity';
import { PlPlanFeatureSourceRestrictionEntity } from './PlPlanFeatureSourceRestriction.entity';
import { DurationUnit, RestrictionState } from '~common/enums';

@Index('fk_plan_feature_restriction_plan_feature_id', ['plPlanFeatureId'], {})
@Entity('pl_plan_feature_restriction')
export class PlPlanFeatureRestrictionEntity extends AbstractEntity<PlPlanFeatureRestrictionEntity> {
  @Column('bigint', { name: 'pl_plan_feature_id' })
  plPlanFeatureId: number;

  @Column('enum', {
    name: 'restriction_state',
    enum: RestrictionState
  })
  restrictionState: RestrictionState;

  @Column('enum', {
    name: 'delay_unit',
    enum: DurationUnit,
    default: DurationUnit.DAY
  })
  delayUnit: DurationUnit;

  @Column('int', { name: 'delay_duration', default: () => "'0'" })
  delayDuration: number;

  @OneToOne(() => PlPlanFeatureNewEntity, (plPlanFeatureNew) => plPlanFeatureNew.plPlanFeatureRestriction, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_plan_feature_id', referencedColumnName: 'id' }])
  plPlanFeature: PlPlanFeatureNewEntity;

  @OneToMany(
    () => PlPlanFeatureSourceRestrictionEntity,
    (plPlanFeatureSourceRestriction) => plPlanFeatureSourceRestriction.plPlanFeatureRestriction,
    {
      onDelete: 'NO ACTION',
      onUpdate: 'NO ACTION',
      // https://github.com/typeorm/typeorm/issues/2859
      persistence: false
    }
  )
  plPlanFeatureSourceRestrictions: PlPlanFeatureSourceRestrictionEntity[];
}
