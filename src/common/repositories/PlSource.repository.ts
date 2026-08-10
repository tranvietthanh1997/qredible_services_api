/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { In, SelectQueryBuilder } from 'typeorm';

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlSourceEntity } from '~common/entities/PlSource.entity';
import { SourceStatus } from '~common/enums';
import { ApiErrorException } from '~common/exceptions';
import { SourceListingSortProperty } from '~modules/v1/source/dto/SourceListing.dto';

@CustomRepository(PlSourceEntity)
export class PlSourceRepository extends BaseRepository<PlSourceEntity> {
  async findByIds(ids: number[]): Promise<PlSourceEntity[]> {
    return this.findBy({ id: In(ids) });
  }

  buildSourceListingQuery(
    sortProperty: SourceListingSortProperty,
    sortDirection: 'ASC' | 'DESC',
    status: SourceStatus,
    title: string,
    elementIdentity: string,
    plSourceId?: number
  ): SelectQueryBuilder<PlSourceEntity> {
    const queryBuilder = this.createQueryBuilder('plSource');
    queryBuilder
      .leftJoinAndSelect('plSource.plFeatureSources', 'plFeatureSources')
      .leftJoinAndSelect('plFeatureSources.plFeature', 'plFeature');

    if (plSourceId) {
      queryBuilder.andWhere('plSource.id = :plSourceId', { plSourceId });
    }

    if (status) {
      queryBuilder.andWhere('plSource.status = :status', { status });
    }

    if (title) {
      queryBuilder.andWhere('plSource.title LIKE :title', {
        title: `%${title}%`
      });
    }

    if (elementIdentity) {
      queryBuilder.andWhere('plSource.elementIdentity LIKE :elementIdentity', {
        elementIdentity: `%${elementIdentity}%`
      });
    }

    if (sortProperty) {
      switch (sortProperty) {
        case 'TITLE':
          queryBuilder.orderBy('plSource.title', sortDirection);
          break;
        case 'STATUS':
          queryBuilder.orderBy('plSource.status', sortDirection);
          break;
        case 'CREATED_AT':
          queryBuilder.orderBy('plSource.createdAt', sortDirection);
          break;
        case 'ELEMENT_IDENTITY':
          queryBuilder.orderBy('plSource.elementIdentity', sortDirection);
          break;
        case 'DESCRIPTION':
          queryBuilder.orderBy('plSource.description', sortDirection);
          break;
        default:
          queryBuilder.orderBy('plSource.createdAt', 'DESC');
          break;
      }
    }
    return queryBuilder;
  }

  async findOneById(plSourceId: number): Promise<PlSourceEntity> {
    const queryBuilder = this.createQueryBuilder('plSource').where('plSource.id = :plSourceId', { plSourceId });
    return queryBuilder.getOne();
  }

  async findOneByIdOrThrow(plSourceId: number): Promise<PlSourceEntity> {
    const plSource = await this.findOneById(plSourceId);
    if (!plSource) {
      throw ApiErrorException.sourceNotFoundException(plSourceId);
    }
    return plSource;
  }
}
