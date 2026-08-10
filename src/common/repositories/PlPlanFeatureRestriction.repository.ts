import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlPlanFeatureRestrictionEntity } from '~common/entities/PlPlanFeatureRestriction.entity';

@CustomRepository(PlPlanFeatureRestrictionEntity)
export class PlPlanFeatureRestrictionRepository extends BaseRepository<PlPlanFeatureRestrictionEntity> {
  // Add custom methods here
}
