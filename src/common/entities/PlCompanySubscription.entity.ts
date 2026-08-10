/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlCompanyEntity } from './PlCompany.entity';
import { PlPlanEntity } from './PlPlan.entity';
import { CompanySubscriptionStatus } from '~common/enums/CompanySubscriptionStatus.enum';
import { PaymentFrequencyEnum } from '~common/enums/PaymentFrequency.enum';

@Index('fk_pl_company_subscription_plan_id', ['plPlanId'], {})
@Index('fk_pl_company_subscription_company_id', ['plCompanyId'], {})
@Index('fk_pl_company_subscription_promo_id', ['plPromoId'], {})
@Entity('pl_company_subscription', { schema: 'qredible_platform' })
export class PlCompanySubscriptionEntity extends AbstractEntity<PlCompanySubscriptionEntity> {
  @Column('bigint', { name: 'pl_company_id' })
  plCompanyId: number;

  @Column('bigint', { name: 'pl_plan_id' })
  plPlanId: number;

  @Column('bigint', { name: 'pl_promo_id' })
  plPromoId: number;

  @Column('varchar', {
    name: 'nmi_plan_number',
    nullable: true,
    length: 128
  })
  nmiPlanNumber: string | null;

  @Column('varchar', {
    name: 'nmi_subscription_number',
    nullable: true,
    length: 128
  })
  nmiSubscriptionNumber: string | null;

  @Column('double', { name: 'nmi_plan_amount', nullable: true })
  nmiPlanAmount: number;

  @Column({ name: 'auto_renew', type: 'boolean', width: 1, default: true })
  autoRenew: boolean;

  @Column('enum', {
    name: 'payment_frequency',
    enum: PaymentFrequencyEnum,
    default: PaymentFrequencyEnum.MONTHLY
  })
  paymentFrequency: PaymentFrequencyEnum;

  @Column('datetime', { name: 'start_date', nullable: true })
  startDate: Date | null;

  @Column('datetime', { name: 'last_due_date', nullable: true })
  lastDueDate: Date | null;

  @Column('datetime', { name: 'next_due_date', nullable: true })
  nextDueDate: Date | null;

  @Column('enum', {
    name: 'status',
    enum: CompanySubscriptionStatus,
    default: CompanySubscriptionStatus.NEW
  })
  status: CompanySubscriptionStatus;

  @Column('datetime', { name: 'last_subscription_check_date', nullable: true })
  lastSubscriptionCheckDate: Date | null;

  @Column('text', { name: 'last_subscription_check_response', nullable: true })
  lastSubscriptionCheckResponse: string | null;

  @ManyToOne(() => PlPlanEntity, (plPlan) => plPlan.plCompanySubscriptions, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'pl_plan_id', referencedColumnName: 'id' }])
  plPlan: PlPlanEntity;

  @ManyToOne(() => PlCompanyEntity, (plCompany) => plCompany.plCompanySubscriptions, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'pl_company_id', referencedColumnName: 'id' }])
  plCompany: PlCompanyEntity;
}
