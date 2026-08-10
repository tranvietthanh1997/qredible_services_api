import { BaseRepository } from './Base.repository';
import { CustomRepository } from '~common/decorators';
import { AcUserRoleEntity } from '~common/entities/AcUserRole.entity';

@CustomRepository(AcUserRoleEntity)
export class AcUserRoleRepository extends BaseRepository<AcUserRoleEntity> {
  // Add custom methods here
}
