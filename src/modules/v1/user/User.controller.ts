import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { UserService } from './User.service';
import { BaseController } from '~common/controllers';

@ApiTags('v1/user')
@Controller({
  path: 'user',
  version: '1'
})
export class UserController extends BaseController {
  constructor(private readonly userService: UserService) {
    super();
  }
}
