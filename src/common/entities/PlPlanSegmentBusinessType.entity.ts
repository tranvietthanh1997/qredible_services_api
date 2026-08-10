/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlPlanEntity } from './PlPlan.entity';
import { PlSegmentBusinessTypeEntity } from './PlSegmentBusinessType.entity';

@Index('fk_plan_segment_business_type_plan_id', ['plPlanId'], {})
@Index('fk_plan_segment_business_type_segment_business_type_id', ['plSegmentBusinessTypeId'], {})
@Entity('pl_plan_segment_business_type', { schema: 'qredible_platform_rtq' })
export class PlPlanSegmentBusinessTypeEntity extends AbstractEntity<PlPlanSegmentBusinessTypeEntity> {
  @Column('bigint', { name: 'pl_segment_business_type_id' })
  plSegmentBusinessTypeId: number;

  @Column('bigint', { name: 'pl_plan_id' })
  plPlanId: number;

  @ManyToOne(() => PlPlanEntity, (plPlan) => plPlan.plPlanSegmentBusinessTypes, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_plan_id', referencedColumnName: 'id' }])
  plPlan: PlPlanEntity;

  @ManyToOne(
    () => PlSegmentBusinessTypeEntity,
    (plSegmentBusinessType) => plSegmentBusinessType.plPlanSegmentBusinessTypes,
    { onDelete: 'NO ACTION', onUpdate: 'NO ACTION' }
  )
  @JoinColumn([{ name: 'pl_segment_business_type_id', referencedColumnName: 'id' }])
  plSegmentBusinessType: PlSegmentBusinessTypeEntity;
}
