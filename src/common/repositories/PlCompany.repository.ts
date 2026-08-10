/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlCompanyEntity } from '~common/entities/PlCompany.entity';

@CustomRepository(PlCompanyEntity)
export class PlCompanyRepository extends BaseRepository<PlCompanyEntity> {}
