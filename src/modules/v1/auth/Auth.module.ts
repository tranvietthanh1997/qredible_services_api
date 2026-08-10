import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './Auth.controller';
import { AuthService } from './Auth.service';
import { JwtStrategy } from './strategies';
import { TypeOrmExModule } from '../typeOrmEx/TypeOrmEx.module';
import { UserModule } from '../user/User.module';
import { AcRoleRepository } from '~common/repositories/AcRole.repository';
import { UserRepository } from '~common/repositories/User.repository';
import { ConfigManager } from '~config/ConfigManager';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([UserRepository, AcRoleRepository]),
    UserModule,
    JwtModule.registerAsync({
      useFactory: async () => ({
        secret: ConfigManager.getJwtSecretKey(),
        signOptions: {
          expiresIn: ConfigManager.getJwtExpiresIn()
        }
      })
    })
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService]
})
export class AuthModule {}
