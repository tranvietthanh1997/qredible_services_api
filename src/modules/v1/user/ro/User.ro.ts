/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { ApiProperty } from '@nestjs/swagger';

import { UserEntity } from '~common/entities/User.entity';

export class UserRo {
  @ApiProperty()
  userId: number;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  email: string;

  constructor(userEntity: UserEntity) {
    this.userId = userEntity.id;
    this.firstName = userEntity.userProfile?.firstName;
    this.lastName = userEntity.userProfile?.lastName;
    this.email = userEntity.email;
  }
}
