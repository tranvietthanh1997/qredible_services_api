/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Not, QueryRunner, SelectQueryBuilder } from 'typeorm';

import { CompanyTypeDto, PlanCreateDto, PlanFeatureDto, PlanUpdateDto } from './dto';
import { PlanListingDto } from './dto/PlanListing.dto';
import { BasePlanRo } from './ro';
import { FeaturePlanDetail, PlanDetailRo, PlanIncludeCompanyType } from './ro/PlanDetail.ro';
import { PlanFeatureListingRo, PlanListingItemRo, PlanListingRo } from './ro/PlanListing.ro';
import { PlanMenuRo } from './ro/PlanMenu.ro';
import { FeatureConfigConstant, FeatureLimitsMap } from '~common/constants';
import { FeatureConfigDto } from '~common/dto/FeatureConfig.dto';
import { PlFeatureNewEntity } from '~common/entities/PlFeatureNew.entity';
import { PlFeatureSourceEntity } from '~common/entities/PlFeatureSource.entity';
import { PlPlanEntity } from '~common/entities/PlPlan.entity';
import { PlPlanFeatureEntity } from '~common/entities/PlPlanFeature.entity';
import { PlPlanFeatureNewEntity } from '~common/entities/PlPlanFeatureNew.entity';
import { PlPlanFeatureRestrictionEntity } from '~common/entities/PlPlanFeatureRestriction.entity';
import { PlPlanFeatureSourceRestrictionEntity } from '~common/entities/PlPlanFeatureSourceRestriction.entity';
import { PlPlanMenuEntity } from '~common/entities/PlPlanMenu.entity';
import { PlPlanSegmentBusinessTypeEntity } from '~common/entities/PlPlanSegmentBusinessType.entity';
import { PlSegmentBusinessTypeEntity } from '~common/entities/PlSegmentBusinessType.entity';
import { UserEntity } from '~common/entities/User.entity';
import { PlanStatus } from '~common/enums';
import { ApiErrorException } from '~common/exceptions';
import { DatabaseUtils } from '~common/helpers';
import { PlCompanySubscriptionRepository } from '~common/repositories/PlCompanySubscription.repository';
import { PlFeatureNewRepository } from '~common/repositories/PlFeatureNew.repository';
import { PlPlanRepository } from '~common/repositories/PlPlan.repository';
import { PlPlanFeatureNewRepository } from '~common/repositories/PlPlanFeatureNew.repository';
import { PlPlanMenuRepository } from '~common/repositories/PlPlanMenu.repository';
import { PlPlanSegmentBusinessTypeRepository } from '~common/repositories/PlPlanSegmentBusinessType.repository';
import { PlSegmentBusinessTypeRepository } from '~common/repositories/PlSegmentBusinessType.repository';
import { PaginationRo } from '~common/ro';

@Injectable()
export class PlanService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @InjectRepository(PlPlanRepository)
    private readonly plPlanRepository: PlPlanRepository,
    @InjectRepository(PlFeatureNewRepository)
    private readonly plFeatureNewRepository: PlFeatureNewRepository,
    @InjectRepository(PlSegmentBusinessTypeRepository)
    private readonly plSegmentBusinessTypeRepository: PlSegmentBusinessTypeRepository,
    @InjectRepository(PlPlanFeatureNewRepository)
    private readonly plPlanFeatureNewRepository: PlPlanFeatureNewRepository,
    @InjectRepository(PlCompanySubscriptionRepository)
    private readonly plCompanySubscriptionRepository: PlCompanySubscriptionRepository,
    @InjectRepository(PlPlanSegmentBusinessTypeRepository)
    private readonly plPlanSegmentBusinessTypeRepository: PlPlanSegmentBusinessTypeRepository,
    @InjectRepository(PlCompanySubscriptionRepository)
    private readonly plCompanySubscription: PlCompanySubscriptionRepository,
    @InjectRepository(PlPlanMenuRepository)
    private readonly plPlanMenuRepository: PlPlanMenuRepository
  ) {}

  async createPlan(_user: UserEntity, dto: PlanCreateDto): Promise<BasePlanRo> {
    const includedSegmentBusinessTypeEntities = await this.getSegmentBusinessTypes(dto.includedCompanyTypes);
    const includedPlanEntities = await this.getPlans(dto.includedPlanIds);
    const featureIds = dto.features.map((feature) => feature.plFeatureId);
    const featureEntities = await this.getFeatureEntities(featureIds, dto.features);
    const focusFeaturesDto = dto.focusFeatures ?? [];
    await this.validateFocusFeatures(dto.features, focusFeaturesDto, includedPlanEntities);
    await this.validateFeatureLimits(dto.featureLimits);
    const focusFeatureIds = new Set(focusFeaturesDto.map((f) => f.plFeatureId));
    const plPlanMenu: PlPlanMenuEntity = await this.getPlanMenu(dto.plPlanMenuId);

    const planEntity = await DatabaseUtils.performTransactionalOperation(this.dataSource, async (queryRunner) => {
      const planEntity: PlPlanEntity = await queryRunner.manager.save(PlPlanEntity, {
        name: dto.title,
        description: dto.description,
        detailDescription: dto.detailDescription,
        monthlyFee: dto.monthlyFee,
        annualFee: dto.annualFee,
        trialDuration: dto.trialDuration,
        trialUnit: dto.trialUnit,
        system: dto.system,
        region: dto.region,
        status: dto.status ?? PlanStatus.ACTIVE,
        metadata: this.mergePlanMetadata(undefined, dto.metadata, dto.featureLimits),
        plPlanMenuId: plPlanMenu?.id,
        isStarter: dto.isStarter,
        enableCcPaymentMonthly: dto.enableCcPaymentMonthly,
        enableCcPaymentAnnually: dto.enableCcPaymentAnnually,
        enableEftPaymentMonthly: dto.enableEftPaymentMonthly,
        enableEftPaymentAnnually: dto.enableEftPaymentAnnually,
        currency: dto.currency,
        enableSkipPaywall: dto.enableSkipPaywall,
        isShowPaywall: dto.isShowPaywall
      });

      const planFeatureEntities: Partial<PlPlanFeatureNewEntity>[] = featureEntities.map((featureEntity) => {
        return {
          plPlanId: planEntity.id,
          plFeatureId: featureEntity.id,
          isFocusFeature: focusFeatureIds.has(featureEntity.id)
        };
      });

      await this.savePlanFeatures(planFeatureEntities, queryRunner, dto.features, featureEntities);

      if (includedSegmentBusinessTypeEntities.length) {
        await queryRunner.manager.save(
          PlPlanSegmentBusinessTypeEntity,
          includedSegmentBusinessTypeEntities.map((segmentBusinessType) => ({
            plPlanId: planEntity.id,
            plSegmentBusinessTypeId: segmentBusinessType.id
          }))
        );
      }

      if (includedPlanEntities.length) {
        await queryRunner.manager.update(
          PlPlanEntity,
          { id: In(dto.includedPlanIds) },
          {
            includedInPlanId: planEntity.id
          }
        );
      }

      if (dto.isStarter) {
        await this.disableStarterPlanForOthers(queryRunner, planEntity.id);
      }

      return planEntity;
    });

    return { plPlanId: planEntity.id };
  }

  private getPlanMenu(plPlanMenuId: number): Promise<PlPlanMenuEntity> {
    if (!plPlanMenuId) {
      return null;
    }
    return this.plPlanMenuRepository.findOneByIdOrThrow(plPlanMenuId);
  }

  private mergePlanMetadata(
    existingMetadata: unknown,
    dtoMetadata: unknown,
    featureLimits: FeatureLimitsMap | undefined
  ): unknown {
    if (featureLimits == null) {
      return dtoMetadata != null ? dtoMetadata : existingMetadata;
    }
    const merged: Record<string, unknown> = {
      ...this.toPlainMetadataObject(existingMetadata),
      ...this.toPlainMetadataObject(dtoMetadata)
    };
    merged.feature_limits = {
      ...((merged.feature_limits as Record<string, unknown>) ?? {}),
      ...featureLimits
    };
    return merged;
  }

  /** Coerce an untrusted JSON value to a plain object, dropping prototype-pollution keys. */
  private toPlainMetadataObject(value: unknown): Record<string, unknown> {
    if (value == null || typeof value !== 'object' || Array.isArray(value)) {
      return {};
    }
    const safe: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }
      safe[key] = val;
    }
    return safe;
  }

  private async validateFeatureLimits(featureLimits: FeatureLimitsMap | undefined): Promise<void> {
    if (featureLimits == null) {
      return;
    }
    if (typeof featureLimits !== 'object' || Array.isArray(featureLimits)) {
      throw ApiErrorException.invalidFeatureLimitsException('featureLimits must be an object keyed by feature slug.');
    }

    for (const [slug, variableMap] of Object.entries(featureLimits)) {
      if (variableMap == null || typeof variableMap !== 'object' || Array.isArray(variableMap)) {
        throw ApiErrorException.invalidFeatureLimitsException(`featureLimits["${slug}"] must be an object.`, { slug });
      }

      const feature = await this.plFeatureNewRepository.findOneBySlug(slug);
      if (feature == null) {
        throw ApiErrorException.invalidFeatureLimitsException(`Unknown feature slug "${slug}" in featureLimits.`, {
          slug
        });
      }
      const allowedTiersByVariable = this.resolveAllowedTiers(feature);
      for (const [variableCode, tier] of Object.entries(variableMap)) {
        if (tier !== null && (typeof tier !== 'number' || !Number.isFinite(tier))) {
          throw ApiErrorException.invalidFeatureLimitsException(
            `featureLimits["${slug}"]["${variableCode}"] must be a number or null.`,
            { slug, variableCode }
          );
        }
        const allowedTiers = allowedTiersByVariable.get(variableCode);
        if (allowedTiers == null) {
          throw ApiErrorException.invalidFeatureLimitsException(
            `Variable "${variableCode}" is not a limiting factor of feature "${slug}".`,
            { slug, variableCode }
          );
        }
        if (!allowedTiers.some((allowedTier) => allowedTier === tier)) {
          throw ApiErrorException.featureLimitTierNotAllowedException(slug, variableCode, tier, allowedTiers);
        }
      }
    }
  }

  /**
   * Resolve the allowed tier set per variable for a resolved feature (OD-X=B): the
   * feature's authored `capacityTiers` when present, otherwise the variable registry's
   * default tiers. Variables with neither (e.g. read-only `currentProductCount`) are
   * absent from the map, so a tier picked for them is rejected as a non-limiting factor.
   */
  private resolveAllowedTiers(feature: PlFeatureNewEntity): Map<string, (number | null)[]> {
    const allowedTiersByVariable = new Map<string, (number | null)[]>();

    const limitingFactors = (feature.featureConfig as FeatureConfigDto | null)?.limitingFactors ?? [];
    for (const limitingFactor of limitingFactors) {
      // Only treat a Limiting Factor as authoritative when it actually has tiers;
      // an empty/absent capacityTiers must not shadow the registry-default fallback below.
      if (limitingFactor?.variableCode && limitingFactor.capacityTiers?.length) {
        allowedTiersByVariable.set(limitingFactor.variableCode, limitingFactor.capacityTiers);
      }
    }

    for (const variable of FeatureConfigConstant.VARIABLE_REGISTRY) {
      if (!allowedTiersByVariable.has(variable.code) && variable.defaultTiers) {
        allowedTiersByVariable.set(variable.code, [...variable.defaultTiers]);
      }
    }

    return allowedTiersByVariable;
  }

  async updatePlan(_user: UserEntity, dto: PlanUpdateDto): Promise<BasePlanRo> {
    const isInvalidIncludedPlanIds = dto.includedPlanIds?.some((id) => id === dto.plPlanId);
    if (isInvalidIncludedPlanIds) {
      throw ApiErrorException.invalidIncludedPlanIdsException(dto.includedPlanIds);
    }
    const planEntity = await this.plPlanRepository.findByIdOrThrow(dto.plPlanId);
    const includedSegmentBusinessTypeEntities = await this.getSegmentBusinessTypes(dto.includedCompanyTypes);
    const includedPlanEntities = await this.getPlans(dto.includedPlanIds);
    const featuresDto = dto?.features;
    const featureIds = featuresDto?.map((feature) => feature.plFeatureId);
    const featureEntities = await this.getFeatureEntities(featureIds, featuresDto);
    const focusFeaturesDto = dto.focusFeatures ?? [];
    if (featuresDto?.length) {
      await this.validateFocusFeatures(featuresDto, focusFeaturesDto, includedPlanEntities);
    }
    await this.validateFeatureLimits(dto.featureLimits);
    const focusFeatureIds = new Set(focusFeaturesDto.map((f) => f.plFeatureId));
    const plPlanMenu: PlPlanMenuEntity = await this.getPlanMenu(dto.plPlanMenuId);

    await DatabaseUtils.performTransactionalOperation(this.dataSource, async (queryRunner) => {
      const updatedPlanEntity: Partial<PlPlanEntity> = {};
      if (dto.title != null) {
        updatedPlanEntity.name = dto.title;
      }
      if (dto.description != null) {
        updatedPlanEntity.description = dto.description;
      }
      if (dto.detailDescription != undefined) {
        updatedPlanEntity.detailDescription = dto.detailDescription;
      }
      if (dto.monthlyFee != null) {
        updatedPlanEntity.monthlyFee = dto.monthlyFee;
      }
      if (dto.annualFee != null) {
        updatedPlanEntity.annualFee = dto.annualFee;
      }
      if (dto.trialDuration != null) {
        updatedPlanEntity.trialDuration = dto.trialDuration;
      }
      if (dto.trialUnit != null) {
        updatedPlanEntity.trialUnit = dto.trialUnit;
      }
      if (dto.system != null) {
        updatedPlanEntity.system = dto.system;
      }
      if (dto.region != null) {
        updatedPlanEntity.region = dto.region;
      }
      if (dto.status != null) {
        updatedPlanEntity.status = dto.status;
      }

      if (dto.metadata != null || dto.featureLimits != null) {
        // Merge into existing metadata so featureDescriptions / other slugs survive (HC-4, OD-J).
        updatedPlanEntity.metadata = this.mergePlanMetadata(planEntity.metadata, dto.metadata, dto.featureLimits);
      }

      if (dto.plPlanMenuId !== undefined) {
        updatedPlanEntity.plPlanMenuId = plPlanMenu ? plPlanMenu.id : null;
      }

      if (dto.isStarter != planEntity.isStarter) {
        updatedPlanEntity.isStarter = dto.isStarter;
      }

      if (dto.enableCcPaymentMonthly !== undefined) {
        updatedPlanEntity.enableCcPaymentMonthly = dto.enableCcPaymentMonthly;
      }

      if (dto.enableCcPaymentAnnually !== undefined) {
        updatedPlanEntity.enableCcPaymentAnnually = dto.enableCcPaymentAnnually;
      }

      if (dto.enableEftPaymentMonthly !== undefined) {
        updatedPlanEntity.enableEftPaymentMonthly = dto.enableEftPaymentMonthly;
      }

      if (dto.enableEftPaymentAnnually !== undefined) {
        updatedPlanEntity.enableEftPaymentAnnually = dto.enableEftPaymentAnnually;
      }

      if (dto.enableSkipPaywall !== undefined) {
        updatedPlanEntity.enableSkipPaywall = dto.enableSkipPaywall;
      }

      if (dto.isShowPaywall !== undefined) {
        updatedPlanEntity.isShowPaywall = dto.isShowPaywall;
      }

      if (dto.currency) {
        updatedPlanEntity.currency = dto.currency;
      }

      if (Object.keys(updatedPlanEntity).length) {
        await queryRunner.manager.update(PlPlanEntity, dto.plPlanId, updatedPlanEntity);

        if (updatedPlanEntity.isStarter) {
          await this.disableStarterPlanForOthers(queryRunner, dto.plPlanId);
        }
      }

      if (includedSegmentBusinessTypeEntities.length) {
        await queryRunner.manager.delete(PlPlanSegmentBusinessTypeEntity, {
          plPlanId: dto.plPlanId
        });
        await queryRunner.manager.save(
          PlPlanSegmentBusinessTypeEntity,
          includedSegmentBusinessTypeEntities.map((segmentBusinessType) => ({
            plPlanId: planEntity.id,
            plSegmentBusinessTypeId: segmentBusinessType.id
          }))
        );
      }

      if (includedPlanEntities) {
        await queryRunner.manager.update(PlPlanEntity, { includedInPlanId: planEntity.id }, { includedInPlanId: null });
        if (includedPlanEntities.length) {
          await queryRunner.manager.update(
            PlPlanEntity,
            { id: In(dto.includedPlanIds) },
            {
              includedInPlanId: planEntity.id
            }
          );
        }
      }

      if (featureEntities.length) {
        const planFeatureEntities: PlPlanFeatureNewEntity[] = await this.plPlanFeatureNewRepository.findByPlanId(
          planEntity.id,
          ['plPlanFeatureRestriction', 'plPlanFeatureRestriction.plPlanFeatureSourceRestrictions']
        );
        const insertPlanFeatureEntities: Partial<PlPlanFeatureNewEntity>[] = [];
        const updatePlanFeatureEntities: PlPlanFeatureNewEntity[] = [];
        for (const featureEntity of featureEntities) {
          const planFeatureEntity = planFeatureEntities.find((entity) => entity.plFeatureId === featureEntity.id);
          if (!planFeatureEntity) {
            insertPlanFeatureEntities.push({
              plPlanId: planEntity.id,
              plFeatureId: featureEntity.id,
              isFocusFeature: focusFeatureIds.has(featureEntity.id)
            });
          } else {
            planFeatureEntity.isFocusFeature = focusFeatureIds.has(featureEntity.id);
            updatePlanFeatureEntities.push(planFeatureEntity);
          }
        }

        await this.removePlanFeatures(planFeatureEntities, featureEntities, queryRunner);

        await this.savePlanFeatures(insertPlanFeatureEntities, queryRunner, dto.features, featureEntities);

        await this.updatePlanFeatures(updatePlanFeatureEntities, dto.features, featureEntities, queryRunner);
      }
    });

    return { plPlanId: planEntity.id };
  }

  async deletePlan(_user: UserEntity, plPlanId: number): Promise<boolean> {
    const plPlan: PlPlanEntity = await this.plPlanRepository.findByIdOrThrow(plPlanId);
    await this.validateDeletePlan(plPlan);
    return await DatabaseUtils.performTransactionalOperation(this.dataSource, async (queryRunner) => {
      const planFeatureEntities: PlPlanFeatureNewEntity[] = await this.plPlanFeatureNewRepository.findByPlanId(
        plPlan.id,
        ['plPlanFeatureRestriction']
      );
      const planFeatureRestrictionIds = planFeatureEntities
        .map((entity) => entity.plPlanFeatureRestriction?.id)
        .filter(Boolean);

      await queryRunner.manager.delete(PlPlanFeatureSourceRestrictionEntity, {
        plPlanFeatureRestrictionId: In(planFeatureRestrictionIds)
      });

      await queryRunner.manager.delete(PlPlanFeatureRestrictionEntity, {
        id: In(planFeatureRestrictionIds)
      });

      await queryRunner.manager.delete(PlPlanFeatureNewEntity, { plPlanId: plPlan.id });

      await queryRunner.manager.update(PlPlanEntity, { includedInPlanId: plPlan.id }, { includedInPlanId: null });

      await queryRunner.manager.delete(PlPlanSegmentBusinessTypeEntity, {
        plPlanId: plPlan.id
      });

      await queryRunner.manager.delete(PlPlanFeatureEntity, { plPlanId: plPlan.id });

      const result = await queryRunner.manager.delete(PlPlanEntity, plPlan.id);

      return result.affected == 1;
    });
  }

  async validateDeletePlan(plPlan: PlPlanEntity): Promise<void> {
    const isStarter = plPlan.isStarter;
    if (isStarter) {
      throw ApiErrorException.starterPlanDeletionException(plPlan.id, isStarter);
    }
    const numberOfCompanySubscriptionPlans: number = await this.plCompanySubscriptionRepository.countCompaniesByPlanId(
      plPlan.id
    );
    if (numberOfCompanySubscriptionPlans > 0) {
      throw ApiErrorException.planHasCompanySubscriptionsException(plPlan.id, numberOfCompanySubscriptionPlans);
    }
  }

  async planListing(planListingDto: PlanListingDto): Promise<PlanListingRo> {
    const { itemsPerPage, currentPage } = planListingDto;

    const queryBuilder: SelectQueryBuilder<PlPlanEntity> = this.plPlanRepository.buildPlanListingQuery(planListingDto);
    const totalItems = await queryBuilder.getCount();
    let plPlans: PlPlanEntity[] = [];
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    queryBuilder.skip(itemsPerPage * (currentPage - 1));
    queryBuilder.take(itemsPerPage);
    plPlans = await queryBuilder.getMany();
    const itemCount = plPlans.length;
    const plPlanIds: number[] = plPlans.map((item) => item.id);
    const plPlanMenuIds: number[] = plPlans
      .filter((plPlan) => plPlan.plPlanMenuId != null)
      .map((item) => item.plPlanMenuId);
    const plPlanMenus: PlPlanMenuEntity[] = await this.plPlanMenuRepository.findPlanMenuByIds(plPlanMenuIds);
    const userCountMap: Map<number, number> = await this.buildUserCountMap(plPlanIds);

    const planItemsList: PlanListingItemRo[] = plPlans.length
      ? plPlans.map((item) => {
          return {
            plPlanId: item.id,
            name: item.name,
            description: item.description,
            isStarter: item.isStarter,
            detailDescription: item.detailDescription,
            status: item.status,
            metadata: item.metadata,
            monthlyFee: item.monthlyFee,
            annualFee: item.annualFee,
            features: item.plPlanFeatureNews?.length ? this.buildFeaturePlanRo(item.plPlanFeatureNews) : [],
            userCount: userCountMap.get(item.id) ?? 0,
            menu: item.plPlanMenuId
              ? this.buildPlanMenuRo(plPlanMenus.find((planMenu) => planMenu.id == item.plPlanMenuId))
              : null,
            enableCcPaymentMonthly: item.enableCcPaymentMonthly,
            enableCcPaymentAnnually: item.enableCcPaymentAnnually,
            enableEftPaymentMonthly: item.enableEftPaymentMonthly,
            enableEftPaymentAnnually: item.enableEftPaymentAnnually,
            currency: item.currency,
            enableSkipPaywall: item.enableSkipPaywall,
            isShowPaywall: item.isShowPaywall
          };
        })
      : [];

    const paginationRO: PaginationRo = {
      totalItems: totalItems,
      itemCount: itemCount,
      itemsPerPage: itemsPerPage,
      totalPages: totalPages,
      currentPage: currentPage
    };

    let planListingRo = new PlanListingRo();
    planListingRo = {
      ...planListingRo,
      pagination: paginationRO,
      items: planItemsList
    };

    return planListingRo;
  }

  private buildPlanMenuRo(planMenu: PlPlanMenuEntity): PlanMenuRo {
    let planMenuRo = null;
    if (planMenu) {
      planMenuRo = {
        plPlanMenuId: planMenu.id,
        name: planMenu.name,
        url: planMenu.url
      };
    }
    return planMenuRo;
  }

  private async buildUserCountMap(plPlanIds: number[]): Promise<Map<number, number>> {
    const userCountMap: Map<number, number> = new Map<number, number>();
    const companyCounts: { plPlanId: number; companyCount: number }[] =
      await this.plCompanySubscription.countCompanyByPlanIds(plPlanIds);
    for (const companyCount of companyCounts) {
      userCountMap.set(companyCount.plPlanId, companyCount.companyCount);
    }

    return userCountMap;
  }

  async getPlanDetail(plPlanId: number): Promise<PlanDetailRo> {
    const plPlan = await this.plPlanRepository.findOneWithIncudedPlanByIdOrThrow(plPlanId);

    const plPlanSegmentBusinessType =
      await this.plPlanSegmentBusinessTypeRepository.findWithSegmentBusinessTypeByPlanId(plPlanId);

    const planFeatureNews = await this.plPlanFeatureNewRepository.findOneWithSourceRestrictionByPlanId(plPlanId);
    const plSegmentIds = Array.from(
      new Set(plPlanSegmentBusinessType.map((item) => item.plSegmentBusinessType.plSegmentId))
    );
    let planDetailRo = new PlanDetailRo();
    // Generate includeCompanyTypes array
    const includedCompanyTypes: PlanIncludeCompanyType[] = plSegmentIds.map((plSegmentId) => {
      const plBusinessTypeIds = plPlanSegmentBusinessType
        .filter((item) => item.plSegmentBusinessType.plSegmentId === plSegmentId)
        .map((item) => item.plSegmentBusinessType.plBusinessTypeId);
      return {
        plSegmentId,
        plBusinessTypeIds
      };
    });

    const planFeatures: FeaturePlanDetail[] = [];
    const focusPlanFeatures: FeaturePlanDetail[] = [];
    if (planFeatureNews?.length) {
      for (const planFeatureNew of planFeatureNews) {
        const {
          plFeatureNew: {
            id,
            title,
            description,
            summary,
            subscriptionPrice,
            addonPrice,
            listInAddons,
            status,
            plParentFeatureId
          },
          plPlanFeatureRestriction
        } = planFeatureNew;
        const restriction = plPlanFeatureRestriction
          ? {
              state: plPlanFeatureRestriction.restrictionState,
              delayDuration: plPlanFeatureRestriction.delayDuration,
              delayUnit: plPlanFeatureRestriction.delayUnit,
              sourceIds: plPlanFeatureRestriction.plPlanFeatureSourceRestrictions.map(
                (source) => source.plFeatureSource.plSourceId
              )
            }
          : null;

        planFeatures.push({
          plFeatureId: id,
          plParentFeatureId,
          title,
          description,
          summary,
          subscriptionPrice,
          addonPrice,
          listInAddons: listInAddons,
          status: status,
          restriction
        });

        if (planFeatureNew.isFocusFeature) {
          focusPlanFeatures.push({
            plFeatureId: id,
            plParentFeatureId,
            title,
            description,
            summary,
            subscriptionPrice,
            addonPrice,
            listInAddons: listInAddons,
            status: status,
            restriction
          });
        }
      }
    }
    const includePlanIds = plPlan.plPlans?.length ? plPlan.plPlans.map((item) => item.id) : [];
    const plPlanMenu = await this.getPlanMenu(plPlan.plPlanMenuId);

    planDetailRo = {
      ...planDetailRo,
      plPlanId: plPlan.id,
      includedCompanyTypes: includedCompanyTypes ?? [],
      includedPlanIds: includePlanIds,
      name: plPlan.name,
      description: plPlan.description,
      isStarter: plPlan.isStarter,
      detailDescription: plPlan.detailDescription,
      status: plPlan.status,
      metadata: plPlan.metadata,
      monthlyFee: plPlan.monthlyFee,
      annualFee: plPlan.annualFee,
      trialDuration: plPlan.trialDuration,
      trialUnit: plPlan.trialUnit,
      features: planFeatures ?? [],
      focusFeatures: focusPlanFeatures ?? [],
      menu: this.buildPlanMenuRo(plPlanMenu),
      enableCcPaymentMonthly: plPlan.enableCcPaymentMonthly,
      enableCcPaymentAnnually: plPlan.enableCcPaymentAnnually,
      enableEftPaymentMonthly: plPlan.enableEftPaymentMonthly,
      enableEftPaymentAnnually: plPlan.enableEftPaymentAnnually,
      currency: plPlan.currency,
      enableSkipPaywall: plPlan.enableSkipPaywall,
      isShowPaywall: plPlan.isShowPaywall
    };
    return planDetailRo;
  }

  async getPlanMenuList(): Promise<PlanMenuRo[]> {
    const plPlanMenus: PlPlanMenuEntity[] = await this.plPlanMenuRepository.find();
    const planMenuRos: PlanMenuRo[] = plPlanMenus.map((plPlanMenu) => {
      return this.buildPlanMenuRo(plPlanMenu);
    });
    return planMenuRos;
  }

  private async updatePlanFeatures(
    updatePlanFeatureEntities: PlPlanFeatureNewEntity[],
    features: PlanFeatureDto[],
    featureEntities: PlFeatureNewEntity[],
    queryRunner: QueryRunner
  ): Promise<void> {
    if (!updatePlanFeatureEntities.length) {
      return;
    }
    const updatePlanFeatureRestrictionEntities: PlPlanFeatureRestrictionEntity[] = [];
    const deletePlanFeatureRestrictionIds: number[] = [];
    const deletePlanFeatureSourceRestrictionIds: number[] = [];
    const insertPlanFeatureSourceRestrictions: Partial<PlPlanFeatureSourceRestrictionEntity>[] = [];
    for (const planFeatureEntity of updatePlanFeatureEntities) {
      const featureDto = features.find((feature) => feature.plFeatureId === planFeatureEntity.plFeatureId);
      let planFeatureRestrictionEntity = planFeatureEntity.plPlanFeatureRestriction;
      if (!featureDto.restriction && planFeatureRestrictionEntity) {
        deletePlanFeatureRestrictionIds.push(planFeatureRestrictionEntity.id);
        continue;
      }

      if (featureDto.restriction) {
        if (!planFeatureRestrictionEntity) {
          planFeatureRestrictionEntity = new PlPlanFeatureRestrictionEntity();
        }
        planFeatureRestrictionEntity.plPlanFeatureId = planFeatureEntity.id;
        planFeatureRestrictionEntity.restrictionState = featureDto.restriction.state;
        planFeatureRestrictionEntity.delayUnit = featureDto.restriction.delayUnit;
        planFeatureRestrictionEntity.delayDuration = featureDto.restriction.delayDuration;

        if (planFeatureRestrictionEntity.id) {
          updatePlanFeatureRestrictionEntities.push(planFeatureRestrictionEntity);
          const plPlanFeatureSourceRestrictionIds = planFeatureRestrictionEntity.plPlanFeatureSourceRestrictions.map(
            (restriction) => restriction.id
          );
          if (plPlanFeatureSourceRestrictionIds.length) {
            deletePlanFeatureSourceRestrictionIds.push(...plPlanFeatureSourceRestrictionIds);
          }
        } else {
          planFeatureRestrictionEntity = await queryRunner.manager.save(
            PlPlanFeatureRestrictionEntity,
            planFeatureRestrictionEntity
          );
          planFeatureEntity.plPlanFeatureRestriction = planFeatureRestrictionEntity;
        }

        const featureEntity = featureEntities.find((feature) => feature.id === planFeatureEntity.plFeatureId);
        const mapFeatureSourceId = new Map<number, number>();
        let restrictedFeatureSourceIds: number[] = featureEntity.plFeatureSources.map((featureSource) => {
          mapFeatureSourceId.set(featureSource.id, featureSource.plSourceId);
          return featureSource.id;
        });
        if (featureDto.restriction.sourceIds.length) {
          restrictedFeatureSourceIds = restrictedFeatureSourceIds.filter((featureSourceId) =>
            featureDto.restriction.sourceIds.includes(mapFeatureSourceId.get(featureSourceId))
          );
        }
        const newPlanFeatureSourceRestrictionEntities = restrictedFeatureSourceIds.map((featureSourceId) => ({
          plPlanFeatureRestrictionId: planFeatureRestrictionEntity.id,
          plFeatureSourceId: featureSourceId
        }));
        insertPlanFeatureSourceRestrictions.push(...newPlanFeatureSourceRestrictionEntities);
      }
    }
    await queryRunner.manager.save(PlPlanFeatureNewEntity, updatePlanFeatureEntities);
    if (deletePlanFeatureRestrictionIds.length) {
      await queryRunner.manager.delete(PlPlanFeatureSourceRestrictionEntity, {
        plPlanFeatureRestrictionId: In(deletePlanFeatureRestrictionIds)
      });
      await queryRunner.manager.delete(PlPlanFeatureRestrictionEntity, {
        id: In(deletePlanFeatureRestrictionIds)
      });
    }
    if (deletePlanFeatureSourceRestrictionIds.length) {
      await queryRunner.manager.delete(PlPlanFeatureSourceRestrictionEntity, {
        id: In(deletePlanFeatureSourceRestrictionIds)
      });
    }
    if (insertPlanFeatureSourceRestrictions.length) {
      await queryRunner.manager.save(PlPlanFeatureSourceRestrictionEntity, insertPlanFeatureSourceRestrictions);
    }
    if (updatePlanFeatureRestrictionEntities.length) {
      await queryRunner.manager.save(PlPlanFeatureRestrictionEntity, updatePlanFeatureRestrictionEntities);
    }
  }

  private async removePlanFeatures(
    planFeatureEntities: PlPlanFeatureNewEntity[],
    featureEntities: PlFeatureNewEntity[],
    queryRunner: QueryRunner
  ): Promise<void> {
    const removePlanFeatureEntities: PlPlanFeatureNewEntity[] = [];
    for (const planFeatureEntity of planFeatureEntities) {
      const shouldRemove = !featureEntities.some((featureEntity) => featureEntity.id === planFeatureEntity.plFeatureId);
      if (shouldRemove) {
        removePlanFeatureEntities.push(planFeatureEntity);
      }
    }
    if (removePlanFeatureEntities.length) {
      const removePlanFeatureRestrictionIds = removePlanFeatureEntities
        .map((planFeature) => planFeature.plPlanFeatureRestriction?.id)
        .filter(Boolean);
      await queryRunner.manager.delete(PlPlanFeatureSourceRestrictionEntity, {
        plPlanFeatureRestrictionId: In(removePlanFeatureRestrictionIds)
      });
      await queryRunner.manager.delete(PlPlanFeatureRestrictionEntity, { id: In(removePlanFeatureRestrictionIds) });
      await queryRunner.manager.remove(PlPlanFeatureNewEntity, removePlanFeatureEntities);
    }
  }

  private async savePlanFeatures(
    planFeatureEntities: Partial<PlPlanFeatureNewEntity>[],
    queryRunner: QueryRunner,
    featuresDto: PlanFeatureDto[],
    featureEntities: PlFeatureNewEntity[]
  ): Promise<void> {
    if (!planFeatureEntities.length) {
      return;
    }
    planFeatureEntities = await queryRunner.manager.save(PlPlanFeatureNewEntity, planFeatureEntities);

    let planFeatureRestrictionEntities: Partial<PlPlanFeatureRestrictionEntity>[] = [];
    const mapPlanFeatureIdToFeatureSourceIds = new Map<number, PlFeatureSourceEntity[]>();
    for (const planFeatureEntity of planFeatureEntities) {
      const featureDto = featuresDto.find((feature) => feature.plFeatureId === planFeatureEntity.plFeatureId);
      if (featureDto.restriction) {
        planFeatureRestrictionEntities.push({
          plPlanFeatureId: planFeatureEntity.id,
          restrictionState: featureDto.restriction.state,
          delayUnit: featureDto.restriction.delayUnit,
          delayDuration: featureDto.restriction.delayDuration
        });

        const featureEntity = featureEntities.find((feature) => feature.id === planFeatureEntity.plFeatureId);
        let restrictedFeatureSources: PlFeatureSourceEntity[] = featureEntity.plFeatureSources;
        if (featureDto.restriction.sourceIds.length) {
          restrictedFeatureSources = restrictedFeatureSources.filter((featureSource) =>
            featureDto.restriction.sourceIds.includes(featureSource.plSourceId)
          );
        }
        mapPlanFeatureIdToFeatureSourceIds.set(planFeatureEntity.id, restrictedFeatureSources);
      }
    }
    if (planFeatureRestrictionEntities.length) {
      planFeatureRestrictionEntities = await queryRunner.manager.save(
        PlPlanFeatureRestrictionEntity,
        planFeatureRestrictionEntities
      );
      const planFeatureSourceRestrictionEntities: Partial<PlPlanFeatureSourceRestrictionEntity>[] = [];
      for (const planFeatureRestrictionEntity of planFeatureRestrictionEntities) {
        const restrictedFeatureSources = mapPlanFeatureIdToFeatureSourceIds.get(
          planFeatureRestrictionEntity.plPlanFeatureId
        );
        restrictedFeatureSources?.forEach((featureSource) => {
          planFeatureSourceRestrictionEntities.push({
            plPlanFeatureRestrictionId: planFeatureRestrictionEntity.id,
            plFeatureSourceId: featureSource.id
          });
        });
      }
      await queryRunner.manager.save(PlPlanFeatureSourceRestrictionEntity, planFeatureSourceRestrictionEntities);
    }
  }

  private async validateFocusFeatures(
    features: PlanFeatureDto[],
    focusFeatures: PlanFeatureDto[],
    includedPlanEntities: PlPlanEntity[]
  ): Promise<void> {
    if (!focusFeatures?.length) return;

    const allowedFeatureIds = new Set(features.map((f) => f.plFeatureId));
    if (includedPlanEntities?.length) {
      const includedPlanIds = includedPlanEntities.map((plan) => plan.id);
      const includedPlanFeatures = await this.plPlanFeatureNewRepository.findByPlanIds(includedPlanIds);
      for (const pf of includedPlanFeatures) {
        allowedFeatureIds.add(pf.plFeatureId);
      }
    }

    const invalidIds = focusFeatures.map((f) => f.plFeatureId).filter((id) => !allowedFeatureIds.has(id));
    if (invalidIds.length) {
      throw ApiErrorException.invalidParamException(
        `Focus Features must be a subset of features and included plans' features`,
        { invalidFeatureIds: invalidIds }
      );
    }
  }

  private async getFeatureEntities(featureIds: number[], features: PlanFeatureDto[]): Promise<PlFeatureNewEntity[]> {
    if (!featureIds?.length) {
      return [];
    }
    const featureEntities = await this.plFeatureNewRepository.findByFeatureIds(featureIds, ['plFeatureSources']);
    if (featureIds.length !== featureEntities.length) {
      const notFoundFeatureIds = featureIds.filter((id) => !featureEntities.some((feature) => feature.id === id));
      throw ApiErrorException.featuresNotFoundException(notFoundFeatureIds);
    }
    for (const featureEntity of featureEntities) {
      const featureDto = features.find((feature) => feature.plFeatureId === featureEntity.id);
      if (featureDto.restriction?.sourceIds.length) {
        const notFoundSourceIds = featureDto.restriction.sourceIds.filter(
          (sourceId) => !featureEntity.plFeatureSources.some((featureSource) => featureSource.plSourceId === sourceId)
        );
        if (notFoundSourceIds.length) {
          throw ApiErrorException.sourcesNotFoundException(notFoundSourceIds, featureEntity.id);
        }
      }
    }

    return featureEntities;
  }

  private async getPlans(planIds: number[]): Promise<PlPlanEntity[]> {
    let planEntities: PlPlanEntity[] = null;
    if (planIds?.length === 0) {
      return [];
    }
    if (planIds?.length) {
      planEntities = await this.plPlanRepository.findByPlanIds(planIds);
      if (planIds.length !== planEntities.length) {
        const notFoundPlanIds = planIds.filter((id) => !planEntities.some((plan) => plan.id === id));
        throw ApiErrorException.plansNotFoundException(notFoundPlanIds);
      }
    }

    return planEntities;
  }

  private async getSegmentBusinessTypes(
    includedCompanyTypes: CompanyTypeDto[]
  ): Promise<PlSegmentBusinessTypeEntity[]> {
    if (!includedCompanyTypes) {
      return [];
    }
    if (includedCompanyTypes.length === 0) {
      return await this.plSegmentBusinessTypeRepository.find();
    }
    const includedSegmentBusinessTypeEntities: PlSegmentBusinessTypeEntity[] = [];
    for (const companyTypeDto of includedCompanyTypes) {
      const plSegmentBusinessTypeEntities =
        await this.plSegmentBusinessTypeRepository.findBySegmentIdAndBusinessTypeIds(
          companyTypeDto.plSegmentId,
          companyTypeDto.plBusinessTypeIds
        );
      if (plSegmentBusinessTypeEntities.length !== companyTypeDto.plBusinessTypeIds.length) {
        const notFoundBusinessTypeIds = companyTypeDto.plBusinessTypeIds.filter(
          (id) =>
            !plSegmentBusinessTypeEntities.some((segmentBusinessType) => segmentBusinessType.plBusinessTypeId === id)
        );
        throw ApiErrorException.segmentBusinessTypeNotFoundException(
          companyTypeDto.plSegmentId,
          notFoundBusinessTypeIds
        );
      }
      includedSegmentBusinessTypeEntities.push(...plSegmentBusinessTypeEntities);
    }

    return includedSegmentBusinessTypeEntities;
  }

  private buildFeaturePlanRo(plPlanFeatures: PlPlanFeatureNewEntity[]): PlanFeatureListingRo[] {
    const planFeatureListingRos: PlanFeatureListingRo[] = [];
    for (const item of plPlanFeatures) {
      planFeatureListingRos.push({
        plFeatureId: item.plFeatureId,
        plParentFeatureId: item.plFeatureNew.plParentFeatureId,
        title: item.plFeatureNew.title,
        status: item.plFeatureNew.status
      });
    }

    return planFeatureListingRos;
  }

  private async disableStarterPlanForOthers(queryRunner: QueryRunner, planId: number): Promise<void> {
    await queryRunner.manager.update(
      PlPlanEntity,
      { isStarter: true, id: Not(planId) },
      {
        isStarter: false
      }
    );
  }
}
