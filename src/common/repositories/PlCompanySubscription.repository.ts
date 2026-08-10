/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlCompanySubscriptionEntity } from '~common/entities/PlCompanySubscription.entity';

@CustomRepository(PlCompanySubscriptionEntity)
export class PlCompanySubscriptionRepository extends BaseRepository<PlCompanySubscriptionEntity> {
  async countCompaniesByPlanId(planId: number): Promise<number> {
    const queryBuilder = this.createQueryBuilder('plCompanySubscription').where(
      'plCompanySubscription.plPlanId = :planId',
      { planId: planId }
    );
    return queryBuilder.getCount();
  }

  async countCompanyByPlanIds(plPlanIds: number[]): Promise<{ plPlanId: number; companyCount: number }[]> {
    let companyCounting: { plPlanId: number; companyCount: number }[] = [];
    if (plPlanIds.length) {
      const queryBuilder = this.createQueryBuilder('plCompanySubscription')
        .select('plCompanySubscription.plPlanId', 'plPlanId')
        .addSelect('COUNT(plCompanySubscription.plCompanyId)', 'companyCount')
        .innerJoin('plCompanySubscription.plCompany', 'plCompany')
        .where('plCompanySubscription.plPlanId IN (:plPlanIds)', { plPlanIds })
        .andWhere('plCompany.delete = false')
        .groupBy('plCompanySubscription.plPlanId');

      companyCounting = await queryBuilder.getRawMany<{ plPlanId: number; companyCount: number }>();
    }

    return companyCounting;
  }
}
