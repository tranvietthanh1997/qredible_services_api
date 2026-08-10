import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { PlBusinessTypeMetadataEntity } from '~common/entities/PlBusinessTypeMetadata.entity';

@CustomRepository(PlBusinessTypeMetadataEntity)
export class PlBusinessTypeMetadataRepository extends BaseRepository<PlBusinessTypeMetadataEntity> {
  // Add custom methods here
}
