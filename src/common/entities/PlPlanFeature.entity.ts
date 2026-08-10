/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlPlanEntity } from './PlPlan.entity';
import { PlanFeatureConfigDto } from '~common/dto/PlanFeatureConfig.dto';

@Index('fk_pl_plan_feature_feature_id', ['plFeatureId'], {})
@Index('fk_pl_plan_feature_plan_id', ['plPlanId'], {})
@Entity('pl_plan_feature', { schema: 'qredible_platform_rtq' })
export class PlPlanFeatureEntity extends AbstractEntity<PlPlanFeatureEntity> {
  @Column('bigint', { name: 'pl_plan_id' })
  plPlanId: number;

  @Column('bigint', { name: 'pl_feature_id' })
  plFeatureId: number;

  @Column('json', { name: 'plan_feature_config' })
  planFeatureConfig: PlanFeatureConfigDto;

  @ManyToOne(() => PlPlanEntity, (plPlan) => plPlan.plPlanFeatureNews, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_plan_id', referencedColumnName: 'id' }])
  plPlan: PlPlanEntity;
}
