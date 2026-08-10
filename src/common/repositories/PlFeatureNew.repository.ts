/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { In, SelectQueryBuilder } from 'typeorm';

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlFeatureNewEntity } from '~common/entities/PlFeatureNew.entity';
import { ApiErrorException } from '~common/exceptions';
import { Relation } from '~common/types';
import { FeatureListingDto } from '~modules/v1/feature/dto/FeatureListing.dto';

@CustomRepository(PlFeatureNewEntity)
export class PlFeatureNewRepository extends BaseRepository<PlFeatureNewEntity> {
  async findByFeatureIds(
    featureIds: number[],
    relations: Relation<PlFeatureNewEntity, 1>[] = []
  ): Promise<PlFeatureNewEntity[]> {
    return await this.find({ where: { id: In(featureIds) }, relations });
  }

  async findById(featureId: number, relations: Relation<PlFeatureNewEntity, 1>[] = []): Promise<PlFeatureNewEntity> {
    return await this.findOne({ where: { id: featureId }, relations });
  }

  async findByIdOrThrow(
    featureId: number,
    relations: Relation<PlFeatureNewEntity, 1>[] = []
  ): Promise<PlFeatureNewEntity> {
    const feature = await this.findById(featureId, relations);
    if (!feature) {
      throw ApiErrorException.featureNotFoundException(featureId);
    }
    return feature;
  }

  buildFeatureNewListingQuery(featureListingDto: FeatureListingDto): SelectQueryBuilder<PlFeatureNewEntity> {
    const { sortProperty, sortDirection, status, title } = featureListingDto;
    const queryBuilder = this.createQueryBuilder('plFeatureNew')
      .leftJoinAndSelect('plFeatureNew.plFeatureSources', 'plFeatureSources')
      .leftJoinAndSelect('plFeatureSources.plSource', 'plSource');

    if (status) {
      queryBuilder.andWhere('plFeatureNew.status = :status', { status });
    }

    if (title) {
      queryBuilder.andWhere('plFeatureNew.title LIKE :title', {
        title: `%${title}%`
      });
    }

    if (sortProperty) {
      switch (sortProperty) {
        case 'TITLE':
          queryBuilder.orderBy('plFeatureNew.title', sortDirection);
          break;
        case 'STATUS':
          queryBuilder.orderBy('plFeatureNew.status', sortDirection);
          break;
        case 'CREATED_AT':
          queryBuilder.orderBy('plFeatureNew.createdAt', sortDirection);
          break;
        case 'DESCRIPTION':
          queryBuilder.orderBy('plFeatureNew.description', sortDirection);
          break;
        case 'SUBSCRIPTION_PRICE':
          queryBuilder.orderBy('plFeatureNew.subscriptionPrice', sortDirection);
          break;
        case 'ADDON_PRICE':
          queryBuilder.orderBy('plFeatureNew.addonPrice', sortDirection);
          break;
        default:
          queryBuilder.orderBy('plFeatureNew.createdAt', 'DESC');
          break;
      }
    }
    return queryBuilder;
  }

  async findChildFeatures(featureId: number): Promise<PlFeatureNewEntity[]> {
    return await this.find({ where: { plParentFeatureId: featureId } });
  }

  async findByIds(featureIds: number[]): Promise<PlFeatureNewEntity[]> {
    if (!(featureIds?.length > 0)) {
      return [];
    }
    return await this.find({ where: { id: In(featureIds) } });
  }

  async findOneBySlug(slug: string): Promise<PlFeatureNewEntity | null> {
    return await this.findOne({ where: { slug }, order: { id: 'ASC' } });
  }
}
