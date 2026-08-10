/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, OneToMany } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlPlanEntity } from './PlPlan.entity';

@Entity('pl_plan_menu', { schema: 'qredible_platform_v1.0' })
export class PlPlanMenuEntity extends AbstractEntity<PlPlanMenuEntity> {
  @Column('varchar', { name: 'name', length: 511 })
  name: string;

  @Column('varchar', { name: 'url', length: 511 })
  url: string;

  @OneToMany(() => PlPlanEntity, (plPlan) => plPlan.plPlanMenu)
  plPlans: PlPlanEntity[];
}
