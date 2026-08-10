/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Not, QueryRunner, SelectQueryBuilder } from 'typeorm';

import { PlSourceNavigationItemRepository } from './../../../common/repositories/PlSourceNavigationItem.repository';
import { InsertNavigationItemDto } from './dto/InsertNavigationItem.dto';
import { SourceCreateDto } from './dto/SourceCreate.dto';
import { SourceListingDto } from './dto/SourceListing.dto';
import { SourceUpdateDto } from './dto/SourceUpdate.dto';
import { UpdateBulkSourceDto } from './dto/UpdateBulkSource.dto';
import { UpdateNavigationItemDto } from './dto/UpdateNavigationItem.dto';
import { BaseSourceRO } from './ro/BaseSource.ro';
import { InsertNavigationItemRo } from './ro/InsertNavigationItem.ro';
import { NavigationItemListingRo } from './ro/NavigationListing.ro';
import { FeatureRO, NavigationItemRO, SourceDetailRo } from './ro/SourceDetail.ro';
import { SourceListingRo } from './ro/SourceListing.ro';
import { UpdateBulkSourceRO } from './ro/UpdateBulkSource.ro';
import { UpdateNavigationItemRo } from './ro/UpdateNavigationItem.ro';
import { S3StorageHelper } from '../s3Storage/s3.storage.helper';
import { S3StorageService } from '../s3Storage/s3Storage.service';
import { EventConstant } from '~common/constants';
import { PlFeatureNewEntity } from '~common/entities/PlFeatureNew.entity';
import { PlFeatureSourceEntity } from '~common/entities/PlFeatureSource.entity';
import { PlNavigationItemEntity } from '~common/entities/PlNavigationItem.entity';
import { PlPlanFeatureSourceRestrictionEntity } from '~common/entities/PlPlanFeatureSourceRestriction.entity';
import { PlS3ResourceEntity } from '~common/entities/PlS3Resource.entity';
import { PlSourceEntity } from '~common/entities/PlSource.entity';
import { PlSourceNavigationItemEntity } from '~common/entities/PlSourceNavigationItem.entity';
import { ApiErrorException } from '~common/exceptions';
import { DatabaseUtils } from '~common/helpers';
import { PlFeatureNewRepository } from '~common/repositories/PlFeatureNew.repository';
import { PlFeatureSourceRepository } from '~common/repositories/PlFeatureSource.repository';
import { PlNavigationItemRepository } from '~common/repositories/PlNavigationItem.repository';
import { PlSourceRepository } from '~common/repositories/PlSource.repository';
import { PaginationRo, SuccessRo } from '~common/ro';

@Injectable()
export class SourceService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @InjectRepository(PlSourceRepository)
    private readonly plSourceRepository: PlSourceRepository,
    @InjectRepository(PlNavigationItemRepository)
    private readonly plNavigationItemRepository: PlNavigationItemRepository,
    @InjectRepository(PlSourceNavigationItemRepository)
    private readonly plSourceNavigationItemRepository: PlSourceNavigationItemRepository,
    @InjectRepository(PlFeatureNewRepository)
    private readonly plFeatureNewRepository: PlFeatureNewRepository,
    @InjectRepository(PlFeatureSourceRepository)
    private readonly plFeatureSourceRepository: PlFeatureSourceRepository,
    private readonly s3StorageService: S3StorageService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async getSourceListing(dto: SourceListingDto): Promise<SourceListingRo> {
    const { itemsPerPage, currentPage, sortProperty, sortDirection, status, title, elementIdentity } = dto;

    const queryBuilder: SelectQueryBuilder<PlSourceEntity> = this.plSourceRepository.buildSourceListingQuery(
      sortProperty,
      sortDirection,
      status,
      title,
      elementIdentity
    );
    const totalItems = await queryBuilder.getCount();
    let plSources: PlSourceEntity[] = [];
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    queryBuilder.skip(itemsPerPage * (currentPage - 1));
    queryBuilder.take(itemsPerPage);
    plSources = await queryBuilder.getMany();
    const itemCount = plSources.length;

    const sourceItemsList: SourceDetailRo[] = [];
    const plSourceIds: number[] = plSources.map((item) => item.id);
    const plSourceNavigationItems: PlSourceNavigationItemEntity[] =
      await this.plSourceNavigationItemRepository.findBySourceIds(plSourceIds);
    const plSourceNavigationItemMap: Map<number, PlSourceNavigationItemEntity[]> =
      this.buildSourceNavigationItemMap(plSourceNavigationItems);

    for (const plSource of plSources) {
      const plSourceNavigationItems: PlSourceNavigationItemEntity[] = plSourceNavigationItemMap.get(plSource.id) || [];
      const sourceItem: SourceDetailRo = await this.buildSourceDetailRo(plSource, plSourceNavigationItems);
      sourceItemsList.push(sourceItem);
    }

    const paginationRO: PaginationRo = {
      totalItems: totalItems,
      itemCount: itemCount,
      itemsPerPage: itemsPerPage,
      totalPages: totalPages,
      currentPage: currentPage
    };

    let sourceListingRo = new SourceListingRo();
    sourceListingRo = {
      ...sourceListingRo,
      pagination: paginationRO,
      items: sourceItemsList
    };

    return sourceListingRo;
  }

  buildSourceNavigationItemMap(
    plSourceNavigationItems: PlSourceNavigationItemEntity[]
  ): Map<number, PlSourceNavigationItemEntity[]> {
    const plSourceNavigationItemMap: Map<number, PlSourceNavigationItemEntity[]> = new Map<
      number,
      PlSourceNavigationItemEntity[]
    >();
    for (const plSourceNavigationItem of plSourceNavigationItems) {
      const plSourceId = plSourceNavigationItem.plSourceId;
      const plSourceNavigationItemArray: PlSourceNavigationItemEntity[] =
        plSourceNavigationItemMap.get(plSourceId) || [];
      plSourceNavigationItemArray.push(plSourceNavigationItem);
      plSourceNavigationItemMap.set(plSourceId, plSourceNavigationItemArray);
    }
    return plSourceNavigationItemMap;
  }

  private async buildSourceDetailRo(
    plSource: PlSourceEntity,
    plSourceNavigationItems: PlSourceNavigationItemEntity[]
  ): Promise<SourceDetailRo> {
    const urlResource = await this.s3StorageService.getS3ResourceUrl(plSource.plScreenshotS3ResourceId);
    let sourceItem: SourceDetailRo = new SourceDetailRo();
    const plFeatureSources: PlFeatureSourceEntity[] = plSource.plFeatureSources;
    sourceItem = {
      ...sourceItem,
      plSourceId: plSource.id,
      title: plSource.title,
      description: plSource.description,
      elementIdentity: plSource.elementIdentity,
      status: plSource.status,
      menu: plSource.menu,
      screenshotResource: {
        url: urlResource,
        resourceId: plSource.plScreenshotS3ResourceId
      },
      navigationItems: this.buildNavigationItemROs(plSourceNavigationItems),
      features: this.buildFeatureROs(plFeatureSources)
    };
    return sourceItem;
  }

  private buildFeatureROs(plFeatureSources: PlFeatureSourceEntity[]): FeatureRO[] {
    let featureROs: FeatureRO[] = [];
    featureROs = plFeatureSources.map((plFeatureSource) => {
      return {
        plFeatureId: plFeatureSource.plFeature.id,
        title: plFeatureSource.plFeature.title
      };
    });
    return featureROs;
  }

  private buildNavigationItemROs(plSourceNavigationItems: PlSourceNavigationItemEntity[]): NavigationItemRO[] {
    let navigationItemROs: NavigationItemRO[] = [];
    navigationItemROs = plSourceNavigationItems.map((plSourceNavigationItem) => {
      return {
        plNavigationItemId: plSourceNavigationItem.plNavigationItem.id,
        name: plSourceNavigationItem.plNavigationItem.name
      };
    });
    return navigationItemROs;
  }

  async getSourceDetail(plSourceId: number): Promise<SourceDetailRo> {
    const queryBuilder: SelectQueryBuilder<PlSourceEntity> = this.plSourceRepository.buildSourceListingQuery(
      null,
      null,
      null,
      null,
      null,
      plSourceId
    );
    const plSource: PlSourceEntity = await queryBuilder.getOne();
    if (!plSource) {
      throw ApiErrorException.sourceNotFoundException(plSourceId);
    }
    const plSourceNavigationItems: PlSourceNavigationItemEntity[] =
      await this.plSourceNavigationItemRepository.findBySourceId(plSource.id, ['plNavigationItem']);
    const sourceItem: SourceDetailRo = await this.buildSourceDetailRo(plSource, plSourceNavigationItems);
    return sourceItem;
  }

  async getNavigationItem(): Promise<NavigationItemListingRo> {
    const navigationItemRo: NavigationItemRO[] = [];

    const navigationItemListing = await this.plNavigationItemRepository.find({ order: { name: 'ASC' } });

    if (navigationItemListing.length) {
      navigationItemListing.map((item) => {
        navigationItemRo.push({
          plNavigationItemId: item.id,
          name: item.name
        });
      });
    }

    return { items: navigationItemRo };
  }

  async insertNavigationItem(dto: InsertNavigationItemDto): Promise<InsertNavigationItemRo> {
    const { name } = dto;

    const existNavigationItem = await this.plNavigationItemRepository.findOne({ where: { name } });
    if (existNavigationItem) {
      throw ApiErrorException.navigationItemDuplicateException(name);
    }

    let newNavigationItem = new PlNavigationItemEntity();
    newNavigationItem.name = name;

    newNavigationItem = await this.plNavigationItemRepository.save(newNavigationItem);
    return { plNavigationItemId: newNavigationItem.id };
  }

  async updateNavigationItem(dto: UpdateNavigationItemDto): Promise<UpdateNavigationItemRo> {
    const { name, plNavigationItemId } = dto;

    const existNavigationItem = await this.plNavigationItemRepository.findOne({
      where: { name, id: Not(plNavigationItemId) }
    });

    if (existNavigationItem) {
      throw ApiErrorException.navigationItemDuplicateException(name);
    }

    let navigationItem = await this.plNavigationItemRepository.findByIdOrThrow(plNavigationItemId);
    navigationItem = {
      ...navigationItem,
      ...(name && name !== navigationItem.name && { name })
    };

    navigationItem = await this.plNavigationItemRepository.save(navigationItem);

    return { plNavigationItemId: navigationItem.id };
  }

  async deleteNavigationItem(navigationId: number): Promise<SuccessRo> {
    const navigationItem = await this.plNavigationItemRepository.findByIdOrThrow(navigationId);

    await this.plSourceNavigationItemRepository.delete({ plNavigationItemId: navigationItem.id });
    await this.plNavigationItemRepository.delete(navigationItem);

    return { success: true };
  }

  async updateSource(dto: SourceUpdateDto): Promise<BaseSourceRO> {
    const {
      plSourceId,
      title,
      description,
      elementIdentity,
      screenshotUploadKey,
      status,
      plFeatureIds,
      plNavigationItemIds,
      menu
    } = dto;
    let plSource: PlSourceEntity = await this.plSourceRepository.findOneByIdOrThrow(plSourceId);
    let deletedS3ResourceId: number;
    plSource = await DatabaseUtils.performTransactionalOperation<PlSourceEntity>(
      this.dataSource,
      async (queryRunner) => {
        plSource = {
          ...plSource,
          ...(title != null && { title: title }),
          ...(description != null && { description: description }),
          ...(elementIdentity != null && { elementIdentity: elementIdentity }),
          ...(status != null && { status: status }),
          ...(menu != undefined && { menu: menu })
        };
        if (screenshotUploadKey) {
          const currentScreenshotResourceId = plSource.plScreenshotS3ResourceId;
          if (currentScreenshotResourceId) {
            deletedS3ResourceId = currentScreenshotResourceId;
          }
          const screenshotUploadKeyPath: string = S3StorageHelper.buildScreenshotUploadKeyPath(screenshotUploadKey);
          const screenshotS3Resource: PlS3ResourceEntity = await this.s3StorageService.moveFile(
            screenshotUploadKey,
            screenshotUploadKeyPath,
            queryRunner
          );
          plSource.plScreenshotS3ResourceId = screenshotS3Resource.id;
        }
        plSource = await queryRunner.manager.save(PlSourceEntity, plSource);
        if (plFeatureIds?.length >= 0) {
          await this.updateFeatureSources(plFeatureIds, plSource, queryRunner);
        }
        if (plNavigationItemIds?.length >= 0) {
          await this.updateSourceNavigationItems(plNavigationItemIds, plSource, queryRunner);
        }
        return plSource;
      }
    );

    if (deletedS3ResourceId) {
      this.eventEmitter.emitAsync(EventConstant.DELETE_S3_RESOURCE, deletedS3ResourceId);
    }
    return { plSourceId: plSource.id };
  }

  async updateBulkSource(dto: UpdateBulkSourceDto): Promise<UpdateBulkSourceRO> {
    const plSources = await this.plSourceRepository.findByIds(dto.plSourceIds);
    if (plSources.length !== dto.plSourceIds.length) {
      const plSourceIds = plSources.map((item) => item.id);
      const notFoundSourceIds = dto.plSourceIds.filter((item) => !plSourceIds.includes(item));
      throw ApiErrorException.sourcesNotFoundException(notFoundSourceIds);
    }
    const plNavigationItems = await this.plNavigationItemRepository.findByIds(dto.plNavigationItemIds);
    const plNavigationItemIds: number[] = [...plNavigationItems.map((item) => item.id)];

    if (plNavigationItems.length !== dto.plNavigationItemIds.length) {
      const notFoundNavigationItemIds = dto.plNavigationItemIds.filter((item) => !plNavigationItemIds.includes(item));
      throw ApiErrorException.navigationItemsNotFoundException(notFoundNavigationItemIds);
    }

    await DatabaseUtils.performTransactionalOperation(this.dataSource, async (queryRunner) => {
      for (const source of plSources) {
        await this.updateSourceNavigationItems(plNavigationItemIds, source, queryRunner);
      }
      const plSourceIds = plSources.map((item) => item.id);
      await queryRunner.manager.update(
        PlSourceEntity,
        { id: In(plSourceIds) },
        {
          ...(dto.description && { description: dto.description }),
          ...(dto.menu && { menu: dto.menu })
        }
      );
    });
    return { plSourceIds: dto.plSourceIds };
  }

  private async updateSourceNavigationItems(
    plNavigationItemIds: number[],
    plSource: PlSourceEntity,
    queryRunner: QueryRunner
  ): Promise<void> {
    const currentSourceNavigationItems: PlSourceNavigationItemEntity[] =
      await this.plSourceNavigationItemRepository.findBySourceId(plSource.id);
    const currentSourceNavigationItemIds: number[] = currentSourceNavigationItems.map(
      (sourceNavigationItem) => sourceNavigationItem.id
    );
    let deleteSourceNavigationItemIds: number[] = [];
    if (plNavigationItemIds.length) {
      const plNavigationItems: PlNavigationItemEntity[] =
        await this.plNavigationItemRepository.findByIds(plNavigationItemIds);
      if (plNavigationItemIds.length > plNavigationItems.length) {
        const notFoundNavigationItemIds: number[] = plNavigationItemIds.filter(
          (id) => !plNavigationItems.map((item) => item.id).includes(id)
        );
        throw ApiErrorException.navigationItemsNotFoundException(notFoundNavigationItemIds);
      }
      const currentNavigationItemIds: number[] = currentSourceNavigationItems.map(
        (sourceNavigationItem) => sourceNavigationItem.plNavigationItemId
      );
      const insertNavigationItemIds: number[] = plNavigationItemIds.filter(
        (plNavigationItemId) => !currentNavigationItemIds.includes(plNavigationItemId)
      );
      const insertSourceNavigationItems: PlSourceNavigationItemEntity[] = insertNavigationItemIds.map(
        (plNavigationItemId) => {
          let plSourceNavigationItem = new PlSourceNavigationItemEntity();
          plSourceNavigationItem = {
            ...plSourceNavigationItem,
            plNavigationItemId: plNavigationItemId,
            plSourceId: plSource.id
          };
          return plSourceNavigationItem;
        }
      );
      if (insertSourceNavigationItems.length > 0) {
        await queryRunner.manager.save(PlSourceNavigationItemEntity, insertSourceNavigationItems);
      }
      const deleteSourceNavigationItems: PlSourceNavigationItemEntity[] = currentSourceNavigationItems.filter(
        (sourceNavigationItem) => !plNavigationItemIds.includes(sourceNavigationItem.plNavigationItemId)
      );
      deleteSourceNavigationItemIds = deleteSourceNavigationItems.map(
        (sourceNavigationItem) => sourceNavigationItem.id
      );
    } else {
      deleteSourceNavigationItemIds = currentSourceNavigationItemIds;
    }
    if (deleteSourceNavigationItemIds.length > 0) {
      await this.deleteSourceNavigationItems(deleteSourceNavigationItemIds, queryRunner);
    }
  }

  private async deleteSourceNavigationItems(
    deleteSourceNavigationItemIds: number[],
    queryRunner: QueryRunner
  ): Promise<void> {
    await queryRunner.manager.delete(PlSourceNavigationItemEntity, {
      id: In(deleteSourceNavigationItemIds)
    });
  }

  private async updateFeatureSources(
    plFeatureIds: number[],
    plSource: PlSourceEntity,
    queryRunner: QueryRunner
  ): Promise<void> {
    const currentFeatureSources: PlFeatureSourceEntity[] = await this.plFeatureSourceRepository.findBySourceId(
      plSource.id
    );
    const currentFeatureSourceIds: number[] = currentFeatureSources.map((featureSource) => featureSource.id);
    let deleteFeatureSourceIds: number[] = [];
    if (plFeatureIds.length) {
      const plFeatureNews: PlFeatureNewEntity[] = await this.plFeatureNewRepository.findByIds(plFeatureIds);
      if (plFeatureIds.length > plFeatureNews.length) {
        const notFoundFeatureIds: number[] = plFeatureIds.filter(
          (id) => !plFeatureNews.map((feature) => feature.id).includes(id)
        );
        throw ApiErrorException.featuresNotFoundException(notFoundFeatureIds);
      }
      const currentFeatureIds: number[] = currentFeatureSources.map((featureSource) => featureSource.plFeatureId);
      const insertFeatureIds: number[] = plFeatureIds.filter((plFeatureId) => !currentFeatureIds.includes(plFeatureId));
      const insertFeatureSources: PlFeatureSourceEntity[] = insertFeatureIds.map((plFeatureId) => {
        let plFeatureSource = new PlFeatureSourceEntity();
        plFeatureSource = {
          ...plFeatureSource,
          plFeatureId: plFeatureId,
          plSourceId: plSource.id
        };
        return plFeatureSource;
      });
      if (insertFeatureSources.length > 0) {
        await queryRunner.manager.save(PlFeatureSourceEntity, insertFeatureSources);
      }
      const deleteFeatureSources: PlFeatureSourceEntity[] = currentFeatureSources.filter(
        (featureSource) => !plFeatureIds.includes(featureSource.plFeatureId)
      );
      deleteFeatureSourceIds = deleteFeatureSources.map((featureSource) => featureSource.id);
    } else {
      deleteFeatureSourceIds = currentFeatureSourceIds;
    }
    if (deleteFeatureSourceIds.length > 0) {
      await this.deleteFeatureSources(deleteFeatureSourceIds, queryRunner);
    }
  }

  private async deleteFeatureSources(deleteFeatureSourceIds: number[], queryRunner: QueryRunner): Promise<void> {
    // delete plan_feature_source_restrictions
    await queryRunner.manager.delete(PlPlanFeatureSourceRestrictionEntity, {
      plFeatureSourceId: In(deleteFeatureSourceIds)
    });
    // delete feature_sources
    await queryRunner.manager.delete(PlFeatureSourceEntity, {
      id: In(deleteFeatureSourceIds)
    });
  }

  async createSource(dto: SourceCreateDto): Promise<BaseSourceRO> {
    const {
      title,
      description,
      elementIdentity,
      screenshotUploadKey,
      status,
      plFeatureIds,
      plNavigationItemIds,
      menu
    } = dto;
    let plSource: PlSourceEntity = new PlSourceEntity();
    const screenshotUploadKeyPath: string = S3StorageHelper.buildScreenshotUploadKeyPath(screenshotUploadKey);
    const screenshotS3Resource: PlS3ResourceEntity = await this.s3StorageService.moveFile(
      screenshotUploadKey,
      screenshotUploadKeyPath
    );
    plSource = {
      ...plSource,
      title,
      description,
      elementIdentity,
      status,
      menu,
      plScreenshotS3ResourceId: screenshotS3Resource.id
    };
    plSource = await DatabaseUtils.performTransactionalOperation<PlSourceEntity>(
      this.dataSource,
      async (queryRunner) => {
        plSource = await queryRunner.manager.save(PlSourceEntity, plSource);
        if (plFeatureIds?.length >= 0) {
          await this.insertFeatureSources(plFeatureIds, plSource, queryRunner);
        }
        if (plNavigationItemIds?.length >= 0) {
          await this.insertSourceNavigationItems(plNavigationItemIds, plSource, queryRunner);
        }
        return plSource;
      }
    );
    return { plSourceId: plSource.id };
  }

  private async insertSourceNavigationItems(
    plNavigationItemIds: number[],
    plSource: PlSourceEntity,
    queryRunner: QueryRunner
  ): Promise<void> {
    const plNavigationItems: PlNavigationItemEntity[] =
      await this.plNavigationItemRepository.findByIds(plNavigationItemIds);
    if (plNavigationItemIds.length > plNavigationItems.length) {
      const notFoundNavigationItemIds: number[] = plNavigationItemIds.filter(
        (id) => !plNavigationItems.map((item) => item.id).includes(id)
      );
      throw ApiErrorException.navigationItemsNotFoundException(notFoundNavigationItemIds);
    }
    const insertSourceNavigationItems: PlSourceNavigationItemEntity[] = plNavigationItemIds.map(
      (plNavigationItemId) => {
        let plSourceNavigationItem = new PlSourceNavigationItemEntity();
        plSourceNavigationItem = {
          ...plSourceNavigationItem,
          plNavigationItemId: plNavigationItemId,
          plSourceId: plSource.id
        };
        return plSourceNavigationItem;
      }
    );
    await queryRunner.manager.save(PlSourceNavigationItemEntity, insertSourceNavigationItems);
  }
  private async insertFeatureSources(
    plFeatureIds: number[],
    plSource: PlSourceEntity,
    queryRunner: QueryRunner
  ): Promise<void> {
    const plFeatureNews: PlFeatureNewEntity[] = await this.plFeatureNewRepository.findByIds(plFeatureIds);
    if (plFeatureIds.length > plFeatureNews.length) {
      const notFoundFeatureIds: number[] = plFeatureIds.filter(
        (id) => !plFeatureNews.map((feature) => feature.id).includes(id)
      );
      throw ApiErrorException.featuresNotFoundException(notFoundFeatureIds);
    }
    const insertFeatureSources: PlFeatureSourceEntity[] = plFeatureIds.map((plFeatureId) => {
      let plFeatureSource = new PlFeatureSourceEntity();
      plFeatureSource = {
        ...plFeatureSource,
        plFeatureId: plFeatureId,
        plSourceId: plSource.id
      };
      return plFeatureSource;
    });
    await queryRunner.manager.save(PlFeatureSourceEntity, insertFeatureSources);
  }
}
