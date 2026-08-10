import { Module } from '@nestjs/common';

import { UserController } from './User.controller';
import { UserService } from './User.service';
import { TypeOrmExModule } from '../typeOrmEx/TypeOrmEx.module';
import { UserRepository } from '~common/repositories/User.repository';

@Module({
  imports: [TypeOrmExModule.forCustomRepository([UserRepository])],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService]
})
export class UserModule {}
