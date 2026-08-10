/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { Repository } from 'typeorm';

import { PlCompanyEntity } from '~common/entities/PlCompany.entity';

export class RepositoryHelper {
  static async findMpcCompany(companyRepository: Repository<PlCompanyEntity>): Promise<PlCompanyEntity> {
    return await companyRepository.findOne({
      where: {
        name: 'Qredible Merchant Processor Client 1'
      }
    });
  }
}
