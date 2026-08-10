---
name: backend-development
description: (local) Backend API design, database architecture, microservices patterns, and test-driven development. Use for designing APIs, database schemas, or backend system architecture.
source: customized wshobson/agents
license: MIT
---

# Backend Development

## API Design

### RESTful Conventions
```
GET    /users          # List users
POST   /users          # Create user
GET    /users/:id      # Get user
PUT    /users/:id      # Update user (full)
PATCH  /users/:id      # Update user (partial)
DELETE /users/:id      # Delete user

GET    /users/:id/posts  # List user's posts
POST   /users/:id/posts  # Create post for user
```

### Response Format
All responses use `CoreApiResponse` wrapper:
```json
{
  "status": "OK",
  "code": 200,
  "statusCode": 200,
  "messages": ["Success"],
  "detail": { ... }
}
```

### Paginated Response Format
```json
{
  "status": "OK",
  "code": 200,
  "messages": ["Success"],
  "detail": {
    "items": [...],
    "pagination": {
      "totalItems": 100,
      "itemCount": 25,
      "itemsPerPage": 25,
      "totalPages": 4,
      "currentPage": 1
    }
  }
}
```

### Error Format
```json
{
  "status": "BAD_REQUEST",
  "code": 400,
  "statusCode": 400,
  "messages": ["Invalid input", "Email is required"],
  "detail": null
}
```

### Controller Pattern
```typescript
@Controller('company')
@ApiTags('Company')
@ApiBearerAuth()
export class CompanyController extends BaseController {
  protected readonly logger = new Logger(this.constructor.name);

  @Get()
  @UseGuards(AuthGuard('jwt'), AccessGuard)
  @Roles(Role.ADMIN)
  @ApiPaginatedResponse({ dataRo: CompanyItemRO })
  async listCompanies(
    @Query() dto: CompanyListingDto,
    @GetUser() user: UserEntity
  ): Promise<CoreApiResponse<CompanyListingRO>> {
    const result = await this.companyService.companyListing(dto);
    return CoreApiResponse.success(result);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'), AccessGuard, PolicyGuard)
  @Policies(CompanyParamPolicyHandler)
  @ApiSingleResponse({ dataRo: CompanyDetailRO })
  async getCompany(
    @Param() dto: CompanyIdDto,
    @GetUser() user: UserEntity
  ): Promise<CoreApiResponse<CompanyDetailRO>> {
    const result = await this.companyService.getCompanyDetail(dto.id);
    return CoreApiResponse.success(result);
  }
}
```

## Database Patterns

### TypeORM Entity Pattern
```typescript
@Entity('pl_company')
export class PlCompanyEntity extends AbstractEntity<PlCompanyEntity> {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'bigint', nullable: true })
  plBusinessTypeId: number;

  @ManyToOne(() => PlBusinessTypeEntity)
  @JoinColumn({ name: 'pl_business_type_id' })
  plBusinessType: PlBusinessTypeEntity;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', nullable: true })
  updatedAt: Date;
}
```

### Query Patterns with TypeORM
```typescript
// Pagination with TypeORM QueryBuilder
async productListing(dto: ProductListingDto): Promise<ProductListingRO> {
  const { paginationOption } = dto;
  const queryBuilder = this.repository.buildListingQuery(dto);
  const totalItems = await queryBuilder.getCount();

  if (paginationOption) {
    const itemsPerPage = paginationOption.itemsPerPage;
    const currentPage = paginationOption.currentPage;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    queryBuilder.skip(itemsPerPage * (currentPage - 1));
    queryBuilder.take(itemsPerPage);

    const items = await queryBuilder.getMany();
    return {
      items,
      pagination: {
        totalItems,
        itemCount: items.length,
        itemsPerPage,
        totalPages,
        currentPage
      }
    };
  }

  return { items: await queryBuilder.getMany() };
}
```

### Pagination DTO
```typescript
export class PaginationOption {
  static readonly DEFAULT_ITEM_PER_PAGE = 25;
  static readonly DEFAULT_CURRENT_PAGE = 1;

  @IsOptional()
  @Transform(({ value }) => Number.parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(99999)
  itemsPerPage: number = PaginationOption.DEFAULT_ITEM_PER_PAGE;

  @IsOptional()
  @Transform(({ value }) => Number.parseInt(value))
  @IsNumber()
  @Min(1)
  currentPage: number = PaginationOption.DEFAULT_CURRENT_PAGE;
}
```

## Authentication

### JWT Strategy (Passport)
```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userRepository: UserRepository) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET || config.get('jwt.secret')
    });
  }

  async validate(payload: JwtPayload): Promise<UserEntity> {
    const { email } = payload;
    const user = await this.userRepository.findOne({
      where: { email, system: System.Q_PLATFORM, delete: false }
    });
    if (!user) {
      throw new UnauthorizedException('Invalid access token');
    }
    return user;
  }
}
```

### Guards and Decorators
```typescript
// Authentication guard
@UseGuards(AuthGuard('jwt'))

// Role-based access control
@UseGuards(AuthGuard('jwt'), AccessGuard)
@Roles(Role.ADMIN, Role.USER)

// Permission-based access control
@UseGuards(AuthGuard('jwt'), AccessGuard)
@Permissions(Permission.VIEW_COMPANY)

// Policy-based access control (resource-level)
@UseGuards(AuthGuard('jwt'), AccessGuard, PolicyGuard)
@Policies(CompanyParamPolicyHandler)

// Get current user
@GetUser() user: UserEntity
```

### Access Guard Pattern
```typescript
@Injectable()
export class AccessGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const user = req.user as UserEntity;
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass()
    ]);

    if (requiredRoles?.length) {
      return await this.accessControlService.hasAtLeastOneRoles(
        user.id,
        requiredRoles
      );
    }

    return true;
  }
}
```

## Caching Strategy

### Redis Cache Service
```typescript
@Injectable()
export class MyService {
  constructor(private readonly cacheService: RedisCacheService) {}

  async getCompany(id: number): Promise<Company> {
    const cacheKey = `company:${id}`;
    const cached = await this.cacheService.getCache<Company>(cacheKey);
    if (cached) {
      return cached;
    }

    const company = await this.repository.findOne({ where: { id } });
    await this.cacheService.putCache(cacheKey, company, 3600); // TTL in seconds
    return company;
  }

  async updateCompany(id: number, data: Partial<Company>): Promise<void> {
    await this.repository.update(id, data);
    await this.cacheService.clearCacheByPrefix(`company:${id}`);
  }
}
```

### Cache Helper
```typescript
// Cache keys use base prefix from environment
const cacheKey = CacheHelper.buildBaseCacheKey() + `company:${id}`;
```

## Rate Limiting

### Throttler Configuration
```typescript
// Uses @nestjs/throttler with Redis storage
const throttleConfig: ThrottlerModuleOptions = {
  throttlers: [{
    ttl: process.env.THROTTLE_TTL || 60, // seconds
    limit: process.env.THROTTLE_LIMIT || 100 // requests per window
  }],
  storage: new ThrottlerStorageRedisService(createRedisClient())
};
```

### Apply Rate Limiting
```typescript
@Controller('api')
@Throttle({ default: { limit: 10, ttl: 60 } }) // Controller-level
export class ApiController {
  @Throttle({ default: { limit: 5, ttl: 60 } }) // Method-level
  @Get('endpoint')
  async endpoint() { ... }
}
```

## Logging

### Logger Pattern
```typescript
export class MyService extends BaseService {
  protected readonly logger = new Logger(this.constructor.name);

  async processData() {
    this.logger.log('Processing data');
    try {
      // ... logic
      this.logger.debug('Debug information');
    } catch (error) {
      this.logger.error(error.message, error.stack);
      throw error;
    }
  }
}
```

### Log Levels
- `logger.log()` - General information
- `logger.error()` - Errors with stack traces
- `logger.warn()` - Warnings
- `logger.debug()` - Debug information

## Error Handling

### Exception Filter
```typescript
@Catch()
export class ControllerExceptionFilter implements ExceptionFilter {
  catch(error: Error, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const errorResponse = CoreApiResponse.error({
      code: error.getStatus?.() || 500,
      statusCode: error.getStatus?.() || 500,
      status: error.name,
      messages: [error.message]
    });
    response.status(errorResponse.statusCode).json(errorResponse);
  }
}
```

### Custom Exceptions
```typescript
throw new ApiErrorException({
  code: ErrorCode.NOT_FOUND.code,
  statusCode: HttpStatus.NOT_FOUND,
  status: ErrorCode.NOT_FOUND.name,
  messages: ['Company not found']
});
```

## Best Practices

- Extend `BaseController` for controllers
- Extend `BaseService` for services
- Use DTOs with `class-validator` for input validation
- Use RO (Response Object) classes for output
- Use `@ApiSingleResponse()` and `@ApiPaginatedResponse()` for Swagger docs
- Always use `@GetUser()` decorator to access current user
- Use transactions for multi-table operations
- Implement proper error handling with `CoreApiResponse`
- Use TypeORM QueryBuilder for complex queries
- Cache frequently accessed data with Redis
- Use guards for authentication and authorization
- Log important operations and errors
