/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, QueryRunner, SelectQueryBuilder } from 'typeorm';

import { PlFeatureSourceRepository } from './../../../common/repositories/PlFeatureSource.repository';
import { FeatureCreateDto, FeatureUpdateDto } from './dto';
import { FeatureListingDto } from './dto/FeatureListing.dto';
import { BaseFeatureRo } from './ro';
import { FeatureListingItemRo, FeatureListingRo, PlanRo } from './ro/FeatureListing.ro';
import { VariableDefinitionRo } from './ro/VariableDefinition.ro';
import { SourceDetailRo } from '../source/ro/SourceDetail.ro';
import { FeatureConfigConstant } from '~common/constants';
import { FeatureConfigDto } from '~common/dto/FeatureConfig.dto';
import { PlFeatureNewEntity } from '~common/entities/PlFeatureNew.entity';
import { PlFeatureSourceEntity } from '~common/entities/PlFeatureSource.entity';
import { PlPlanFeatureNewEntity } from '~common/entities/PlPlanFeatureNew.entity';
import { PlSourceEntity } from '~common/entities/PlSource.entity';
import { UserEntity } from '~common/entities/User.entity';
import { FeatureStatus } from '~common/enums';
import { ApiErrorException } from '~common/exceptions';
import { DatabaseUtils, Lib } from '~common/helpers';
import { PlFeatureNewRepository } from '~common/repositories/PlFeatureNew.repository';
import { PlPlanFeatureNewRepository } from '~common/repositories/PlPlanFeatureNew.repository';
import { PlPlanFeatureSourceRestrictionRepository } from '~common/repositories/PlPlanFeatureSourceRestriction.repository';
import { PlSourceRepository } from '~common/repositories/PlSource.repository';
import { PaginationRo } from '~common/ro';

@Controller('feature')
@ApiTags('feature')
export class FeatureService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @InjectRepository(PlFeatureNewRepository)
    private readonly plFeatureNewRepository: PlFeatureNewRepository,
    @InjectRepository(PlSourceRepository)
    private readonly plSourceRepository: PlSourceRepository,
    @InjectRepository(PlFeatureSourceRepository)
    private readonly plFeatureSourceRepository: PlFeatureSourceRepository,
    @InjectRepository(PlPlanFeatureSourceRestrictionRepository)
    private readonly plPlanFeatureSourceRestrictionRepository: PlPlanFeatureSourceRestrictionRepository,
    @InjectRepository(PlPlanFeatureNewRepository)
    private readonly plPlanFeatureNewRepository: PlPlanFeatureNewRepository
  ) {}

  async createFeature(_user: UserEntity, dto: FeatureCreateDto): Promise<BaseFeatureRo> {
    const sourceEntities: PlSourceEntity[] = await this.validateUpsertFeature(dto.plParentFeatureId, dto.sourceIds);
    this.validateFeatureConfig(dto.featureConfig);
    const slug = Lib.buildSlug(dto.slug || dto.title);
    const featureEntity = await DatabaseUtils.performTransactionalOperation(this.dataSource, async (queryRunner) => {
      const featureEntity: PlFeatureNewEntity = await queryRunner.manager.save(PlFeatureNewEntity, {
        plParentFeatureId: dto.plParentFeatureId,
        title: dto.title,
        slug,
        description: dto.description,
        summary: dto.summary,
        subscriptionPrice: dto.subscriptionPrice,
        addonPrice: dto.addonPrice,
        listInAddons: dto.listInAddons,
        status: dto.status ?? FeatureStatus.ACTIVE,
        featureConfig: dto.featureConfig ?? null
      });

      if (sourceEntities.length) {
        await this.createFeatureSources(sourceEntities, featureEntity.id, queryRunner);
      }

      return featureEntity;
    });

    return { plFeatureId: featureEntity.id };
  }

  async updateFeature(_user: UserEntity, dto: FeatureUpdateDto): Promise<BaseFeatureRo> {
    const featureEntity = await this.plFeatureNewRepository.findByIdOrThrow(dto.plFeatureId);
    const sourceEntities: PlSourceEntity[] = await this.validateUpsertFeature(dto.plParentFeatureId, dto.sourceIds);
    this.validateFeatureConfig(dto.featureConfig);
    await DatabaseUtils.performTransactionalOperation(this.dataSource, async (queryRunner) => {
      const updatedFeatureEntity: Partial<PlFeatureNewEntity> = {};
      if (dto.plParentFeatureId != null) {
        updatedFeatureEntity.plParentFeatureId = dto.plParentFeatureId;
      }
      if (dto.title != null) {
        updatedFeatureEntity.title = dto.title;
      }

      if (dto.slug != null) {
        updatedFeatureEntity.slug = Lib.buildSlug(dto.slug);
      }
      if (dto.description != null) {
        updatedFeatureEntity.description = dto.description;
      }
      if (dto.summary != null) {
        updatedFeatureEntity.summary = dto.summary;
      }
      if (dto.subscriptionPrice != null) {
        updatedFeatureEntity.subscriptionPrice = dto.subscriptionPrice;
      }
      if (dto.addonPrice != null) {
        updatedFeatureEntity.addonPrice = dto.addonPrice;
      }
      if (dto.listInAddons != null) {
        updatedFeatureEntity.listInAddons = dto.listInAddons;
      }
      if (dto.status != null) {
        updatedFeatureEntity.status = dto.status;
      }
      if (dto.featureConfig != null) {
        updatedFeatureEntity.featureConfig = dto.featureConfig;
      }

      if (Object.keys(updatedFeatureEntity).length) {
        await queryRunner.manager.update(PlFeatureNewEntity, dto.plFeatureId, updatedFeatureEntity);
      }

      if (dto.sourceIds != null) {
        await this.modifyFeatureSource(featureEntity.id, sourceEntities, dto.sourceIds, queryRunner);
      }
    });

    return { plFeatureId: featureEntity.id };
  }

  async deleteFeature(_user: UserEntity, featureId: number): Promise<boolean> {
    const feature: PlFeatureNewEntity = await this.plFeatureNewRepository.findByIdOrThrow(featureId, [
      'plPlanFeatureNews'
    ]);
    const featureSource = await this.plFeatureSourceRepository.findOneByFeatureId(featureId);
    if (featureSource?.plPlanFeatureSourceRestrictions.length) {
      throw ApiErrorException.featureSourceAlreadyHavePlanRestrcitionException(
        featureSource.id,
        featureSource.plSourceId
      );
    }
    const childFeatures: PlFeatureNewEntity[] = await this.plFeatureNewRepository.findChildFeatures(featureId);
    if (childFeatures.length) {
      throw ApiErrorException.featureHasChildFeaturesException(
        featureId,
        childFeatures.map((feature) => feature.id)
      );
    }
    const plPlanFeatureNews: PlPlanFeatureNewEntity[] = feature.plPlanFeatureNews;
    if (plPlanFeatureNews?.length > 0) {
      throw ApiErrorException.featureIsUsedInSubscriptionException(featureId);
    }
    return await DatabaseUtils.performTransactionalOperation(this.dataSource, async (queryRunner) => {
      await queryRunner.manager.delete(PlFeatureSourceEntity, {
        plFeatureId: featureId
      });
      const result = await queryRunner.manager.delete(PlFeatureNewEntity, featureId);

      return result.affected == 1;
    });
  }

  async featureListing(featureListingDto: FeatureListingDto): Promise<FeatureListingRo> {
    const { itemsPerPage, currentPage } = featureListingDto;

    const queryBuilder: SelectQueryBuilder<PlFeatureNewEntity> =
      this.plFeatureNewRepository.buildFeatureNewListingQuery(featureListingDto);
    const totalItems = await queryBuilder.getCount();
    let plFeatureNews: PlFeatureNewEntity[] = [];
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    queryBuilder.skip(itemsPerPage * (currentPage - 1));
    queryBuilder.take(itemsPerPage);
    plFeatureNews = await queryBuilder.getMany();
    const itemCount = plFeatureNews.length;
    const plFeatureNewsIds = plFeatureNews.map((item) => item.id);
    const plPlanFeatureNews: PlPlanFeatureNewEntity[] =
      await this.plPlanFeatureNewRepository.findByFeatureIds(plFeatureNewsIds);
    const plPlanFeatureNewMap: Map<number, PlPlanFeatureNewEntity[]> = this.buildPlanFeatureNewMap(plPlanFeatureNews);

    const newFeatureItemsList: FeatureListingItemRo[] = [];
    for (const plFeatureNew of plFeatureNews) {
      let featureSource: SourceDetailRo[] = [];
      if (plFeatureNew.plFeatureSources?.length) {
        featureSource = plFeatureNew.plFeatureSources.map((featureSourceItem) => {
          return {
            plSourceId: featureSourceItem.plSourceId,
            title: featureSourceItem.plSource.title,
            description: featureSourceItem.plSource.description,
            elementIdentity: featureSourceItem.plSource.elementIdentity,
            screenshotResourceId: featureSourceItem.plSource.plScreenshotS3ResourceId
          };
        });
      }
      let featureListingItemRo: FeatureListingItemRo = new FeatureListingItemRo();
      const plPlanFeatureNews: PlPlanFeatureNewEntity[] = plPlanFeatureNewMap.get(plFeatureNew.id) ?? [];
      featureListingItemRo = {
        ...featureListingItemRo,
        plFeatureId: plFeatureNew.id,
        plParentFeatureId: plFeatureNew.plParentFeatureId,
        title: plFeatureNew.title,
        slug: plFeatureNew.slug,
        description: plFeatureNew.description,
        featureUuid: plFeatureNew.featureUuid,
        subscriptionPrice: plFeatureNew.subscriptionPrice,
        addonPrice: plFeatureNew.addonPrice,
        status: plFeatureNew.status,
        createdAt: plFeatureNew.createdAt,
        sources: featureSource,
        plans: this.buildPlanROs(plPlanFeatureNews),
        featureConfig: plFeatureNew.featureConfig ?? null,
        variableRegistry: this.getVariableRegistry(plFeatureNew.title)
      };
      newFeatureItemsList.push(featureListingItemRo);
    }

    const paginationRO: PaginationRo = {
      totalItems: totalItems,
      itemCount: itemCount,
      itemsPerPage: itemsPerPage,
      totalPages: totalPages,
      currentPage: currentPage
    };

    let newFeatureListingRo = new FeatureListingRo();
    newFeatureListingRo = {
      ...newFeatureListingRo,
      pagination: paginationRO,
      items: newFeatureItemsList
    };

    return newFeatureListingRo;
  }

  private buildPlanROs(plPlanFeatureNews: PlPlanFeatureNewEntity[]): PlanRo[] {
    const planRos: PlanRo[] = [];
    for (const plPlanFeatureNew of plPlanFeatureNews) {
      const planRo: PlanRo = {
        plPlanId: plPlanFeatureNew.plPlan.id,
        name: plPlanFeatureNew.plPlan.name
      };
      planRos.push(planRo);
    }
    return planRos;
  }

  private buildPlanFeatureNewMap(plPlanFeatureNews: PlPlanFeatureNewEntity[]): Map<number, PlPlanFeatureNewEntity[]> {
    const plPlanFeatureNewMap: Map<number, PlPlanFeatureNewEntity[]> = new Map();
    for (const plPlanFeatureNew of plPlanFeatureNews) {
      if (plPlanFeatureNewMap.has(plPlanFeatureNew.plFeatureId)) {
        plPlanFeatureNewMap.get(plPlanFeatureNew.plFeatureId).push(plPlanFeatureNew);
      } else {
        plPlanFeatureNewMap.set(plPlanFeatureNew.plFeatureId, [plPlanFeatureNew]);
      }
    }
    return plPlanFeatureNewMap;
  }

  async getFeatureDetail(plFeatureId: number): Promise<FeatureListingItemRo> {
    const featureNew = await this.plFeatureNewRepository.findByIdOrThrow(plFeatureId, [
      'plFeatureSources',
      'plFeatureSources.plSource'
    ]);
    let featureDetailRo = new FeatureListingItemRo();
    featureDetailRo = {
      ...featureDetailRo,
      plFeatureId: featureNew.id,
      plParentFeatureId: featureNew.plParentFeatureId,
      title: featureNew.title,
      slug: featureNew.slug,
      description: featureNew.description,
      summary: featureNew.summary,
      featureUuid: featureNew.featureUuid,
      subscriptionPrice: featureNew.subscriptionPrice,
      addonPrice: featureNew.addonPrice,
      listInAddons: featureNew.listInAddons,
      status: featureNew.status,
      createdAt: featureNew.createdAt,
      sources: [],
      featureConfig: featureNew.featureConfig ?? null,
      variableRegistry: this.getVariableRegistry(featureNew.title)
    };

    if (featureNew.plFeatureSources?.length) {
      const featureSource: SourceDetailRo[] = featureNew.plFeatureSources.map((item) => {
        return {
          plSourceId: item.plSourceId,
          title: item.plSource.title,
          description: item.plSource.description,
          elementIdentity: item.plSource.elementIdentity,
          screenshotResourceId: item.plSource.plScreenshotS3ResourceId
        };
      });

      featureDetailRo = {
        ...featureDetailRo,
        sources: featureSource
      };
    }

    return featureDetailRo;
  }

  /**
   * Source of truth for the Variables tab and threshold/tier validation. When `featureTitle`
   * is given (feature detail/listing embeds), `{featureTitle}` in `defaultDescription` is
   * resolved to it; without it (global `GET /v1/features/variables`) the raw template is returned.
   */
  getVariableRegistry(featureTitle?: string): VariableDefinitionRo[] {
    return FeatureConfigConstant.VARIABLE_REGISTRY.map((variable) => ({
      code: variable.code,
      title: variable.title,
      defaultDescription:
        featureTitle != null
          ? variable.defaultDescription.split(FeatureConfigConstant.FEATURE_TITLE_PLACEHOLDER).join(featureTitle)
          : variable.defaultDescription,
      dataType: variable.dataType,
      default: variable.default,
      defaultTiers: variable.defaultTiers,
      readOnly: variable.readOnly
    }));
  }

  private validateFeatureConfig(featureConfig?: FeatureConfigDto | null): void {
    if (featureConfig == null) {
      return;
    }
    const knownVariableCodes = new Set(FeatureConfigConstant.VARIABLE_REGISTRY.map((variable) => variable.code));

    const seenVariableCodes = new Set<string>();
    for (const limitingFactor of featureConfig.limitingFactors ?? []) {
      if (!knownVariableCodes.has(limitingFactor.variableCode)) {
        throw ApiErrorException.unknownVariableCodeException(limitingFactor.variableCode);
      }

      if (seenVariableCodes.has(limitingFactor.variableCode)) {
        throw ApiErrorException.invalidFeatureConfigException(
          `Duplicate Limiting Factor for variable "${limitingFactor.variableCode}".`,
          { variableCode: limitingFactor.variableCode }
        );
      }
      seenVariableCodes.add(limitingFactor.variableCode);

      const seenTiers = new Set<number | null>();
      for (const tier of limitingFactor.capacityTiers ?? []) {
        if (tier !== null && tier <= 0) {
          throw ApiErrorException.invalidFeatureConfigException(
            `Capacity tiers for "${limitingFactor.variableCode}" must be positive numbers (or null for Unlimited).`,
            { variableCode: limitingFactor.variableCode }
          );
        }
        if (seenTiers.has(tier)) {
          throw ApiErrorException.invalidFeatureConfigException(
            `Duplicate capacity tier for "${limitingFactor.variableCode}".`,
            { variableCode: limitingFactor.variableCode }
          );
        }
        seenTiers.add(tier);
      }
    }

    for (const trigger of featureConfig.triggers ?? []) {
      if (!knownVariableCodes.has(trigger.watchVariableCode)) {
        throw ApiErrorException.unknownVariableCodeException(trigger.watchVariableCode);
      }
      const threshold = trigger.threshold;
      const isRelative = threshold.factor != null || threshold.ofVariableCode != null;
      const isAbsolute = threshold.value != null;
      if (isRelative === isAbsolute) {
        throw ApiErrorException.invalidTriggerThresholdException(
          `Trigger "${trigger.title}" threshold must be exactly one of relative {factor, ofVariableCode} or absolute {value}.`,
          { title: trigger.title }
        );
      }
      if (isRelative) {
        if (threshold.factor == null || threshold.ofVariableCode == null) {
          throw ApiErrorException.invalidTriggerThresholdException(
            `Trigger "${trigger.title}" relative threshold requires both factor and ofVariableCode.`,
            { title: trigger.title }
          );
        }
        if (!knownVariableCodes.has(threshold.ofVariableCode)) {
          throw ApiErrorException.unknownVariableCodeException(threshold.ofVariableCode);
        }
      }
    }
  }

  private async validateUpsertFeature(plParentFeatureId: number, sourceIds: number[]): Promise<PlSourceEntity[]> {
    if (plParentFeatureId != null) {
      await this.plFeatureNewRepository.findByIdOrThrow(plParentFeatureId);
    }
    let sourceEntities: PlSourceEntity[] = [];
    if (sourceIds?.length) {
      const duplicateSourceIds = sourceIds.filter((item, index) => sourceIds.indexOf(item) !== index);
      if (duplicateSourceIds.length) {
        throw ApiErrorException.sourcesDuplicateException(duplicateSourceIds);
      }
      sourceEntities = await this.plSourceRepository.findByIds(sourceIds);
      if (sourceIds.length !== sourceEntities.length) {
        const notFoundSourceIds = sourceIds.filter((id) => !sourceEntities.some((source) => source.id === id));
        if (notFoundSourceIds.length) {
          throw ApiErrorException.sourcesNotFoundException(notFoundSourceIds);
        }
      }
    }
    return sourceEntities;
  }

  private async createFeatureSources(
    sourceEntities: PlSourceEntity[],
    plFeatureId: number,
    queryRunner: QueryRunner
  ): Promise<void> {
    const featureSourceEntities = sourceEntities.map((source) => ({
      plFeatureId: plFeatureId,
      plSourceId: source.id
    }));
    await queryRunner.manager.save(PlFeatureSourceEntity, featureSourceEntities);
  }

  private async modifyFeatureSource(
    featureId: number,
    sourceEntities: PlSourceEntity[],
    sourceIdsDto: number[],
    queryRunner: QueryRunner
  ): Promise<void> {
    let insertFeatureSources: PlSourceEntity[] = [];

    const existingFeatureSources = await this.plFeatureSourceRepository.findManyByFeatureId(featureId);
    const existingSourceIds = existingFeatureSources.map((item) => item.plSourceId);

    insertFeatureSources = sourceEntities.filter((item) =>
      sourceIdsDto.filter((sourceId) => !existingSourceIds.includes(sourceId)).includes(item.id)
    );
    const sourceIdsToDeleteInFeatureSource = existingSourceIds.filter((item) => !sourceIdsDto.includes(item));

    const deleteFeatureSourceIds: number[] = [];
    for (const sourceId of sourceIdsToDeleteInFeatureSource) {
      const featureSource = existingFeatureSources.find((item) => item.plSourceId === sourceId);

      if (featureSource.plPlanFeatureSourceRestrictions.length) {
        await this.handleErrorFeatureSourceExistInPlanRestriction(featureSource);
      }

      deleteFeatureSourceIds.push(featureSource.id);
    }
    if (deleteFeatureSourceIds.length) {
      await queryRunner.manager.delete(PlFeatureSourceEntity, {
        id: In(deleteFeatureSourceIds)
      });
    }

    if (insertFeatureSources.length) {
      await this.createFeatureSources(insertFeatureSources, featureId, queryRunner);
    }
  }

  private async handleErrorFeatureSourceExistInPlanRestriction(featureSource: PlFeatureSourceEntity): Promise<void> {
    const plPlanFeatureSourceRestrictions = featureSource.plPlanFeatureSourceRestrictions;
    const sourceName = featureSource.plSource.title;
    const plPlanFeatureSourceRestrictionIds = plPlanFeatureSourceRestrictions.map((item) => item.id);
    const planFeatureSourceRestriction = await this.plPlanFeatureSourceRestrictionRepository.findWithPlanByIds(
      plPlanFeatureSourceRestrictionIds
    );
    const errorPlanName = planFeatureSourceRestriction.map(
      (item) => item.plPlanFeatureRestriction.plPlanFeature.plPlan.name
    );
    throw ApiErrorException.featureSourceAlreadyHavePlanRestrcitionWithPlansException(sourceName, errorPlanName);
  }
}
