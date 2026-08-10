/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { SelectQueryBuilder } from 'typeorm';

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlPlanEntity } from '~common/entities/PlPlan.entity';
import { ApiErrorException } from '~common/exceptions';
import { PlanListingDto } from '~modules/v1/plan/dto/PlanListing.dto';

@CustomRepository(PlPlanEntity)
export class PlPlanRepository extends BaseRepository<PlPlanEntity> {
  async findOneWithIncudedPlanByIdOrThrow(planId: number): Promise<PlPlanEntity> {
    const plPlan = await this.createQueryBuilder('plPlan')
      .leftJoinAndSelect('plPlan.plPlans', 'plPlans')
      .where('plPlan.id = :id', { id: planId })
      .getOne();

    if (!plPlan) {
      throw ApiErrorException.planNotFoundException(planId);
    }

    return plPlan;
  }

  async findByIdOrThrow(plPlanId: number): Promise<PlPlanEntity> {
    const plan = await this.findOneBy({ id: plPlanId });
    if (!plan) {
      throw ApiErrorException.planNotFoundException(plPlanId);
    }

    return plan;
  }

  async findByPlanIds(includedPlanIds: number[]): Promise<PlPlanEntity[]> {
    return this.createQueryBuilder('plPlan')
      .where('plPlan.id IN (:includedPlanIds)', {
        includedPlanIds
      })
      .getMany();
  }

  buildPlanListingQuery(planListingDto: PlanListingDto): SelectQueryBuilder<PlPlanEntity> {
    const { sortProperty, sortDirection, status, name, planIds, system, region } = planListingDto;
    const queryBuilder = this.createQueryBuilder('plPlan')
      .leftJoinAndSelect('plPlan.plPlanFeatureNews', 'plPlanFeatureNews')
      .leftJoinAndSelect('plPlanFeatureNews.plFeatureNew', 'plFeatureNew');

    if (status) {
      queryBuilder.andWhere('plPlan.status = :status', { status });
    }

    if (name) {
      queryBuilder.andWhere('plPlan.name LIKE :name', {
        name: `%${name}%`
      });
    }

    if (system) {
      queryBuilder.andWhere('plPlan.system LIKE :system', { system });
    }

    if (region) {
      queryBuilder.andWhere('plPlan.region LIKE :region', { region });
    }

    if (planIds && planIds.length) {
      queryBuilder.andWhere('plPlan.id IN (:planIds)', { planIds });
    }

    if (sortProperty) {
      switch (sortProperty) {
        case 'TITLE':
          queryBuilder.orderBy('plPlan.name', sortDirection);
          break;
        case 'STATUS':
          queryBuilder.orderBy('plPlan.status', sortDirection);
          break;
        case 'CREATED_AT':
          queryBuilder.orderBy('plPlan.createdAt', sortDirection);
          break;
        case 'MONTHLY_FEE':
          queryBuilder.orderBy('plPlan.monthlyFee', sortDirection);
          break;
        case 'ANNUAL_FEE':
          queryBuilder.orderBy('plPlan.annualFee', sortDirection);
          break;
        case 'DESCRIPTION':
          queryBuilder.orderBy('plPlan.description', sortDirection);
          break;
        default:
          queryBuilder.orderBy('plPlan.monthlyFee', 'ASC');
          break;
      }
    } else {
      queryBuilder.orderBy('plPlan.monthlyFee', 'ASC');
    }
    return queryBuilder;
  }
}
