/*
 * Copyright (c) 2023, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { GeneralInfoDto } from './dto';
import { GeneralBusinessTypeRo, GeneralInfoRo, SegmentRo } from './ro';
import { PlBusinessTypeEntity } from '~common/entities/PlBusinessType.entity';
import { PlSegmentEntity } from '~common/entities/PlSegment.entity';
import { GeneralRequestField } from '~common/enums';
import { PlBusinessTypeRepository } from '~common/repositories/PlBusinessType.repository';
import { PlSegmentRepository } from '~common/repositories/PlSegment.repository';
import { BaseService } from '~common/services';

@Injectable()
export class GeneralService extends BaseService {
  constructor(
    @InjectRepository(PlBusinessTypeRepository)
    private readonly plBusinessTypeRepository: PlBusinessTypeRepository,
    @InjectRepository(PlSegmentRepository)
    private readonly plSegmentRepository: PlSegmentRepository
  ) {
    super();
  }

  async getGeneralInfo(generalDto: GeneralInfoDto): Promise<GeneralInfoRo> {
    const { requestFields } = generalDto;
    let generalRO: GeneralInfoRo = new GeneralInfoRo();
    for (const requestField of requestFields) {
      switch (requestField) {
        case GeneralRequestField.BUSINESS_TYPE: {
          const businessTypeROs = await this.getBusinessTypeROs();
          generalRO = {
            ...generalRO,
            businessTypes: businessTypeROs
          };
          break;
        }
        case GeneralRequestField.SEGMENT: {
          const segmentROs = await this.getSegmentROs();
          generalRO = {
            ...generalRO,
            segments: segmentROs
          };
          break;
        }
        default:
          break;
      }
    }
    return generalRO;
  }

  private async getBusinessTypeROs(): Promise<GeneralBusinessTypeRo[]> {
    let businessTypeROs = [];
    const businessTypeEntities: PlBusinessTypeEntity[] = await this.plBusinessTypeRepository.findAllWithRelations(
      ['plSegmentBusinessTypes'],
      { name: 'ASC' }
    );
    businessTypeROs = businessTypeEntities.map((businessTypeEntity) => {
      return {
        id: businessTypeEntity.id,
        name: businessTypeEntity.name,
        type: businessTypeEntity.type,
        plSegmentIds: businessTypeEntity.plSegmentBusinessTypes.map((item) => item.plSegmentId)
      };
    });
    return businessTypeROs;
  }

  private async getSegmentROs(): Promise<SegmentRo[]> {
    const segments: PlSegmentEntity[] = await this.plSegmentRepository.find();
    const segmentRos: SegmentRo[] = segments.map((item) => {
      return {
        id: item.id,
        name: item.name,
        type: item.type,
        deletable: item.deletable,
        description: item.description,
        updatedAt: item.updatedAt,
        createdAt: item.createdAt
      };
    });
    return segmentRos;
  }
}
