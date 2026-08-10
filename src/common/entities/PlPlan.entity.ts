/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlCompanySubscriptionEntity } from './PlCompanySubscription.entity';
import { PlPlanFeatureEntity } from './PlPlanFeature.entity';
import { PlPlanFeatureNewEntity } from './PlPlanFeatureNew.entity';
import { PlPlanMenuEntity } from './PlPlanMenu.entity';
import { PlPlanSegmentBusinessTypeEntity } from './PlPlanSegmentBusinessType.entity';
import { DurationUnit, PlanStatus, Region, System } from '~common/enums';
import { PlanCurrencyEnum } from '~common/enums/PlanCurrency.enum';
import { ColumnNumericTransformer } from '~common/transformers/ColumnNumeric.transformer';

@Entity('pl_plan')
export class PlPlanEntity extends AbstractEntity<PlPlanEntity> {
  static readonly BASIC_PLAN = 'Basic';
  static readonly PRO_PLAN = 'Pro';
  static readonly ENTERPRISE_PLAN = 'Enterprise';
  static readonly ENTERPRISE_FOR_BANKING_PLAN = 'Enterprise for Banking';
  static readonly MERCHANT_PROCESSOR = 'Merchant Processor';
  static readonly MERCHANT_PROCESSOR_CLIENT = 'Merchant Processor Client';
  static readonly FREE_PLANS = [
    PlPlanEntity.BASIC_PLAN,
    PlPlanEntity.MERCHANT_PROCESSOR,
    PlPlanEntity.MERCHANT_PROCESSOR_CLIENT
  ];

  @Column('bigint', { name: 'included_in_plan_id' })
  includedInPlanId: number;

  @Column('bigint', { name: 'pl_plan_menu_id', nullable: true })
  plPlanMenuId: number | null;

  @Column('varchar', { name: 'name', length: 256 })
  name: string;

  @Column('varchar', { name: 'description', nullable: true, length: 1023 })
  description: string | null;

  @Column({
    name: 'is_starter',
    type: 'boolean',
    width: 1,
    default: false
  })
  isStarter: boolean;

  @Column({
    name: 'is_enterprise_plan',
    type: 'boolean',
    width: 1,
    default: false
  })
  isEnterprisePlan: boolean;

  @Column({
    name: 'is_merchant_processor_plan',
    type: 'boolean',
    width: 1,
    default: false
  })
  isMerchantProcessorPlan: boolean;

  @Column({
    name: 'is_merchant_processor_client_plan',
    type: 'boolean',
    width: 1,
    default: false
  })
  isMerchantProcessorClientPlan: boolean;

  @Column('decimal', {
    name: 'monthly_fee',
    precision: 15,
    scale: 2,
    default: () => "'0.00'",
    transformer: new ColumnNumericTransformer()
  })
  monthlyFee: number;

  @Column('decimal', {
    name: 'annual_fee',
    precision: 15,
    scale: 2,
    default: () => "'0.00'",
    transformer: new ColumnNumericTransformer()
  })
  annualFee: number;

  @Column('int', { name: 'trial_duration', default: () => "'0'" })
  trialDuration: number;

  @Column('enum', {
    name: 'trial_unit',
    enum: DurationUnit,
    default: DurationUnit.DAY
  })
  trialUnit: DurationUnit;

  @Column('int', { name: 'priority', default: () => "'0'" })
  priority: number;

  @Column('double', {
    name: 'monthly_affiliate_fee',
    nullable: true
  })
  monthlyAffiliateFee: number | null;

  @Column('double', {
    name: 'annual_affiliate_fee',
    nullable: true
  })
  annualAffiliateFee: number | null;

  @Column('enum', {
    name: 'status',
    enum: PlanStatus,
    default: PlanStatus.ACTIVE
  })
  status: PlanStatus;

  @Column('json', {
    name: 'metadata',
    nullable: true
  })
  metadata: unknown | null;

  @Column('enum', {
    name: 'region',
    nullable: true,
    enum: Region
  })
  region: Region;

  @Column('enum', {
    name: 'system',
    nullable: true,
    enum: System
  })
  system: System;

  @Column('json', { name: 'detail_description', nullable: true })
  detailDescription: object;

  @Column({
    name: 'enable_cc_payment_monthly',
    type: 'boolean',
    default: true,
    width: 1
  })
  enableCcPaymentMonthly: boolean;

  @Column({
    name: 'enable_cc_payment_annually',
    type: 'boolean',
    default: false,
    width: 1
  })
  enableCcPaymentAnnually: boolean;

  @Column({
    name: 'enable_eft_payment_monthly',
    type: 'boolean',
    default: true,
    width: 1
  })
  enableEftPaymentMonthly: boolean;

  @Column({
    name: 'enable_eft_payment_annually',
    type: 'boolean',
    default: false,
    width: 1
  })
  enableEftPaymentAnnually: boolean;

  @Column({
    name: 'currency',
    type: 'enum',
    enum: PlanCurrencyEnum,
    default: PlanCurrencyEnum.USD
  })
  currency: PlanCurrencyEnum;

  @Column({
    name: 'enable_skip_paywall',
    type: 'boolean',
    default: false,
    width: 1
  })
  enableSkipPaywall: boolean;

  @Column({
    name: 'is_show_paywall',
    type: 'boolean',
    default: false,
    width: 1
  })
  isShowPaywall: boolean;

  @OneToMany(() => PlPlanFeatureNewEntity, (plPlanFeature) => plPlanFeature.plPlan)
  plPlanFeatureNews: PlPlanFeatureNewEntity[];

  @OneToMany(() => PlPlanSegmentBusinessTypeEntity, (plPlanSegmentBusinessType) => plPlanSegmentBusinessType.plPlan)
  plPlanSegmentBusinessTypes: PlPlanSegmentBusinessTypeEntity[];

  @ManyToOne(() => PlPlanEntity, (plPlan) => plPlan.plPlans, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'included_in_plan_id', referencedColumnName: 'id' }])
  includedInPlan: PlPlanEntity;

  @OneToMany(() => PlPlanEntity, (plPlan) => plPlan.includedInPlan)
  plPlans: PlPlanEntity[];

  @OneToMany(() => PlCompanySubscriptionEntity, (plCompanySubscription) => plCompanySubscription.plPlan)
  plCompanySubscriptions: PlCompanySubscriptionEntity[];

  @OneToMany(() => PlPlanFeatureEntity, (plPlanFeature) => plPlanFeature.plPlan)
  plPlanFeatures: PlPlanFeatureEntity[];

  @ManyToOne(() => PlPlanMenuEntity, (plPlanMenu) => plPlanMenu.plPlans, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION'
  })
  @JoinColumn([{ name: 'pl_plan_menu_id', referencedColumnName: 'id' }])
  plPlanMenu: PlPlanMenuEntity;
}
