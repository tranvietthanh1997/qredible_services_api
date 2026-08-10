import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlSegmentEntity } from '~common/entities/PlSegment.entity';

@CustomRepository(PlSegmentEntity)
export class PlSegmentRepository extends BaseRepository<PlSegmentEntity> {
  // Add custom methods here
}
