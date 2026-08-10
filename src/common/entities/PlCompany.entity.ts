/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

import { PlCompanySubscriptionEntity } from './PlCompanySubscription.entity';
import { CompanyStatus } from '~common/enums/CompanyStatus.enum';

@Index('fk_pl_company_logo_s3_resource_id', ['plLogoS3ResourceId'], {})
@Index('fk_pl_company_user_id', ['userId'], {})
@Index('fk_pl_company_business_type_id', ['plBusinessTypeId'], {})
@Index('fk_pl_company_cover_s3_resource_id', ['coverS3ResourceId'], {})
@Index('fk_pl_company_pl_sale_member_id', ['plSaleMemberId'], {})
@Index('fk_pl_company_qreport_qr_code_s3_resource_id', ['qreportQrCodeS3ResourceId'], {})
@Index('fulltext_pl_company_name', ['name'], { fulltext: true })
@Index('fk_pl_company_promo_id', ['plPromoId'], {})
@Index('fk_pl_company_vault_claimed_user_id', ['vaultClaimedUserId'], {})
@Index('fk_pl_company_platform_claimed_user_id', ['platformClaimedUserId'], {})
@Entity('pl_company', { schema: 'qredible_platform' })
export class PlCompanyEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: number;

  @Column('bigint', { name: 'user_id', nullable: true })
  userId: number | null;

  @Column('bigint', { name: 'pl_sale_member_id', nullable: true })
  plSaleMemberId: number | null;

  @Column('bigint', { name: 'pl_business_type_id' })
  plBusinessTypeId: number;

  @Column('bigint', { name: 'pl_bank_id', nullable: true })
  plBankId: number | null;

  @Column('bigint', { name: 'pl_logo_s3_resource_id', nullable: true })
  plLogoS3ResourceId: number | null;

  @Column('bigint', { name: 'cover_s3_resource_id', nullable: true })
  coverS3ResourceId: number | null;

  @Column('bigint', { name: 'qreport_qr_code_s3_resource_id', nullable: true })
  qreportQrCodeS3ResourceId: number | null;

  @Column('bigint', { name: 'pl_promo_id', nullable: true })
  plPromoId: number | null;

  @Column('bigint', { name: 'platform_claimed_user_id', nullable: true })
  platformClaimedUserId: number | null;

  @Column('bigint', { name: 'vault_claimed_user_id', nullable: true })
  vaultClaimedUserId: number | null;

  @Column('varchar', { name: 'company_number', length: 128 })
  companyNumber: string;

  @Column('varchar', { name: 'name', length: 256 })
  name: string;

  @Column('enum', {
    name: 'status',
    nullable: true,
    enum: CompanyStatus
  })
  status: CompanyStatus | null;

  @Column('varchar', { name: 'description', nullable: true, length: 1024 })
  description: string | null;

  @Column('varchar', { name: 'state', nullable: true, length: 128 })
  state: string | null;

  @Column('int', { name: 'employee_count', default: () => "'0'" })
  employeeCount: number;

  @Column('varchar', {
    name: 'incorporation_type',
    nullable: true,
    length: 256
  })
  incorporationType: string | null;

  @Column({ name: 'is_prospect', type: 'boolean', width: 1, default: false })
  isProspect: boolean;

  @Column({
    type: 'boolean',
    name: 'is_merchant_processor',
    width: 1,
    default: false
  })
  isMerchantProcessor: boolean;

  @Column({
    type: 'boolean',
    name: 'send_from_business_email',
    width: 1,
    default: false
  })
  sendFromBusinessEmail: boolean;

  @Column({
    type: 'boolean',
    name: 'is_merchant_processor_client',
    width: 1,
    default: false
  })
  isMerchantProcessorClient: boolean;

  @Column({
    name: 'has_claim_contact',
    type: 'boolean',
    width: 1,
    default: false
  })
  hasClaimContact: boolean;

  @Column({
    name: 'clicked_claim_email',
    type: 'boolean',
    width: 1,
    default: false
  })
  clickedClaimEmail: boolean;

  @Column('varchar', { name: 'phone', nullable: true, length: 128 })
  phone: string | null;

  @Column('varchar', { name: 'company_email', nullable: true, length: 128 })
  companyEmail: string | null;

  @Column('varchar', { name: 'noti_email', nullable: true, length: 128 })
  notiEmail: string | null;

  @Column('varchar', { name: 'contact_email', nullable: true, length: 128 })
  contactEmail: string | null;

  @Column('varchar', { name: 'linked_in_url', nullable: true, length: 256 })
  linkedInUrl: string | null;

  @Column('varchar', { name: 'twitter_url', nullable: true, length: 256 })
  twitterUrl: string | null;

  @Column('varchar', { name: 'facebook_url', nullable: true, length: 256 })
  facebookUrl: string | null;

  @Column('bigint', { name: 's3_usage', default: () => "'0'" })
  s3Usage: number;

  @Column({ name: 'rtq_submitted', type: 'boolean', width: 1, default: false })
  rtqSubmitted: boolean;

  @Column({
    name: 'manufacture_for_other',
    type: 'boolean',
    width: 1,
    default: false
  })
  manufactureForOther: boolean;

  @Column({
    name: 'required_moq',
    type: 'boolean',
    width: 1,
    default: false
  })
  requiredMoq: boolean;

  @Column({
    name: 'q_verified',
    type: 'boolean',
    width: 1,
    default: false
  })
  qVerified: boolean;

  @Column({
    name: 'has_expired_document_type',
    type: 'boolean',
    width: 1,
    default: false
  })
  hasExpiredDocumentType: boolean;

  @Column({
    name: 'has_rejected_document_type',
    type: 'boolean',
    width: 1,
    default: false
  })
  hasRejectedDocumentType: boolean;

  @Column({
    type: 'boolean',
    name: 'has_parent_company',
    nullable: true,
    width: 1
  })
  hasParentCompany: boolean | null;

  @Column({
    type: 'boolean',
    name: 'has_other_brands',
    nullable: true,
    width: 1
  })
  hasOtherBrands: boolean | null;

  @Column({ type: 'boolean', name: 'has_website', nullable: true, width: 1 })
  hasWebsite: boolean | null;

  @Column({
    type: 'boolean',
    name: 'has_secondary_phone',
    nullable: true,
    width: 1
  })
  hasSecondaryPhone: boolean | null;

  @Column({
    type: 'boolean',
    name: 'has_other_phone',
    nullable: true,
    width: 1
  })
  hasOtherPhone: boolean | null;

  @Column({
    type: 'boolean',
    name: 'has_linkedin_profile',
    nullable: true,
    width: 1
  })
  hasLinkedinProfile: boolean | null;

  @Column({ type: 'boolean', name: 'has_resume', nullable: true, width: 1 })
  hasResume: boolean | null;

  @Column({ type: 'boolean', name: 'has_dbas', nullable: true, width: 1 })
  hasDbas: boolean | null;

  @Column('int', { name: 'click_count', default: () => "'0'" })
  clickCount: number;

  @Column('varchar', {
    name: 'prospect_company_id',
    nullable: true,
    length: 128
  })
  prospectCompanyId: string | null;

  @Column({
    name: 'delete',
    type: 'boolean',
    width: 1,
    default: false
  })
  delete: boolean;

  @Column('datetime', { name: 'added_date', nullable: true })
  addedDate: Date | null;

  @Column('datetime', { name: 'deletion_date', nullable: true })
  deletionDate: Date | null;

  @Column('datetime', { name: 'platform_claim_date', nullable: true })
  platformClaimDate: Date | null;

  @Column('datetime', { name: 'vault_claim_date', nullable: true })
  vaultClaimDate: Date | null;

  @Column('datetime', { name: 'last_import_litigation_date', nullable: true })
  lastImportLitigationDate: Date | null;

  @Column('text', { name: 'proof', nullable: true })
  proof: string;

  @Column('varchar', { name: 'license_number', nullable: true, length: 256 })
  licenseNumber: string | null;

  @Column('datetime', { name: 'license_change_date', nullable: true })
  licenseChangeDate: Date | null;

  @Column('datetime', {
    name: 'last_import_google_review_date',
    nullable: true
  })
  lastImportGoogleReviewDate: Date | null;

  @Column({
    type: 'boolean',
    name: 'configured_tier_alert',
    width: 1,
    default: false
  })
  configuredTierAlert: boolean;

  @Column({
    type: 'boolean',
    name: 'configured_tier_compliance',
    width: 1,
    default: false
  })
  configuredTierCompliance: boolean;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)'
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    nullable: true
  })
  updatedAt: Date | null;

  @OneToMany(() => PlCompanySubscriptionEntity, (plCompanySubscription) => plCompanySubscription.plCompany)
  plCompanySubscriptions: PlCompanySubscriptionEntity[];
}
