---
name: database-design
description: (local) Database schema design, optimization, and migration patterns for MySQL. Use for designing schemas, writing migrations, or optimizing queries.
source: customized wshobson/agents
license: MIT
---

# Database Design

## Schema Design Principles

### Naming Conventions
- Tables: Use `pl_` prefix with snake_case (e.g., `pl_company`, `pl_product`)
- Columns: snake_case (e.g., `created_at`, `updated_at`, `pl_company_id`)
- Foreign keys: `fk_` prefix (e.g., `fk_pl_company_user_id`)
- Indexes: Descriptive names or follow `fk_` pattern

### Base Entity Structure
All entities follow this pattern:
```sql
CREATE TABLE `pl_example` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
);
```

### Normalization Guidelines
```sql
-- 1NF: Atomic values, no repeating groups
-- 2NF: No partial dependencies on composite keys
-- 3NF: No transitive dependencies

-- Example: Company table (normalized)
CREATE TABLE `pl_company` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `pl_business_type_id` bigint DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_pl_company_business_type_id` (`pl_business_type_id`),
  CONSTRAINT `fk_pl_company_business_type_id`
    FOREIGN KEY (`pl_business_type_id`) REFERENCES `pl_business_type` (`id`)
);
```

### Denormalization for Performance
```sql
-- When read performance matters more than write consistency
CREATE TABLE `pl_order_summary` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `pl_order_id` bigint NOT NULL,
  `customer_name` varchar(255),  -- Denormalized from pl_customer
  `total_amount` decimal(10,2),
  `item_count` int,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
);
```

## Index Design

### Common Index Patterns
```sql
-- Standard index for foreign keys
CREATE INDEX `fk_pl_company_user_id` ON `pl_company` (`user_id`);

-- Composite index (order matters!)
CREATE INDEX `idx_orders_user_date` ON `pl_order` (`user_id`, `created_at` DESC);

-- Index on frequently queried columns
CREATE INDEX `idx_company_status` ON `pl_company` (`status`);

-- Full-text index for search
CREATE FULLTEXT INDEX `ft_company_name` ON `pl_company` (`name`);
```

### Index Analysis
```sql
-- Check index usage
SELECT
  TABLE_NAME,
  INDEX_NAME,
  SEQ_IN_INDEX,
  COLUMN_NAME
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = DATABASE()
ORDER BY TABLE_NAME, INDEX_NAME;

-- Find unused indexes
SHOW INDEX FROM `pl_company`;
```

## Migration Patterns

### Stored Procedure Migration Template
```sql
DROP PROCEDURE IF EXISTS `db_schema_release_X_Y`;
DELIMITER ;;
CREATE PROCEDURE `db_schema_release_X_Y`() BEGIN
  DECLARE TableSchema VARCHAR(64);
  SET @TableSchema = (SELECT DATABASE() FROM DUAL);

  -- Create table with IF NOT EXISTS
  CREATE TABLE IF NOT EXISTS `pl_new_table` (
    `id` bigint NOT NULL AUTO_INCREMENT,
    `pl_company_id` bigint NOT NULL,
    `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` datetime DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `fk_pl_new_table_company_id` (`pl_company_id`),
    CONSTRAINT `fk_pl_new_table_company_id`
      FOREIGN KEY (`pl_company_id`) REFERENCES `pl_company` (`id`)
  );

  -- Add column with safety check
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pl_company'
      AND column_name = 'new_column'
      AND table_schema = @TableSchema
  ) THEN
    ALTER TABLE `pl_company`
      ADD COLUMN `new_column` varchar(255) DEFAULT NULL
      AFTER `existing_column`;
  END IF;
END;;
DELIMITER ;

-- Call procedure
CALL db_schema_release_X_Y();

-- Drop procedure after execution
DROP PROCEDURE IF EXISTS `db_schema_release_X_Y`;
```

### Data Migration with Variables
```sql
-- Use variables for parameterized updates
SET @param_name = 'product_scan';
SET @base_path = '$.nonCannabisProductWords';

-- Update JSON columns
UPDATE `pl_config_param`
SET `param_value` = JSON_SET(
    `param_value`,
    @base_path,
    JSON_ARRAY('keyword1', 'keyword2')
)
WHERE `param_name` = @param_name;

-- Batch updates with SELECT INTO
SELECT id INTO @company_id FROM `pl_company` WHERE `name` = 'Example Company';
UPDATE `pl_product` SET `pl_company_id` = @company_id WHERE `id` = 123;
```

### Zero-Downtime Migrations
```
1. Add new column (nullable or with default)
2. Deploy code that writes to both columns
3. Backfill old data in batches
4. Deploy code that reads from new column
5. Remove old column
```

## Query Optimization

### EXPLAIN Analysis
```sql
-- Always use EXPLAIN to analyze queries
EXPLAIN SELECT * FROM `pl_company`
WHERE `status` = 'ACTIVE' AND `pl_business_type_id` = 1;

-- Key metrics to watch:
-- - type: ALL (full scan) vs ref/index (indexed)
-- - rows: estimated rows examined
-- - Extra: Using index, Using where, Using filesort
```

### Common Optimizations
```sql
-- Use EXISTS instead of IN for large sets
SELECT * FROM `pl_company` c
WHERE EXISTS (
  SELECT 1 FROM `pl_product` p
  WHERE p.`pl_company_id` = c.`id`
);

-- Pagination with keyset (cursor) instead of OFFSET
SELECT * FROM `pl_product`
WHERE `created_at` < '2024-01-01'
ORDER BY `created_at` DESC
LIMIT 20;

-- Use subqueries for complex filtering
SELECT * FROM `pl_company`
WHERE `id` IN (
  SELECT DISTINCT `pl_company_id`
  FROM `pl_product`
  WHERE `status` = 'ACTIVE'
);
```

### JSON Column Queries
```sql
-- Query JSON columns
SELECT * FROM `pl_config_param`
WHERE JSON_SEARCH(`param_value`, 'one', 'keyword', NULL, '$.keywords[*]') IS NOT NULL;

-- Update JSON arrays
UPDATE `pl_config_param`
SET `param_value` = JSON_ARRAY_APPEND(
    `param_value`,
    '$.keywords',
    'new_keyword'
)
WHERE `param_name` = 'product_scan';
```

## Constraints & Data Integrity

```sql
-- Primary key (auto-increment bigint)
ALTER TABLE `pl_company` ADD PRIMARY KEY (`id`);

-- Foreign key with cascade
ALTER TABLE `pl_product`
  ADD CONSTRAINT `fk_pl_product_company_id`
  FOREIGN KEY (`pl_company_id`)
  REFERENCES `pl_company` (`id`)
  ON DELETE CASCADE;

-- Unique constraint
ALTER TABLE `pl_company`
  ADD CONSTRAINT `uniq_company_name`
  UNIQUE (`name`);

-- Check constraint (MySQL 8.0.16+)
ALTER TABLE `pl_product`
  ADD CONSTRAINT `chk_price_positive`
  CHECK (`price` >= 0);
```

## Best Practices

- Use `bigint` for primary keys with `AUTO_INCREMENT`
- Always add `created_at` (timestamp) and `updated_at` (datetime nullable)
- Use backticks for all identifiers
- Use stored procedures for schema migrations with version naming
- Always check `IF NOT EXISTS` before creating tables/columns
- Use variables (`SET @var`) for parameterized operations
- Test migrations on production-size data before deploying
- Use transactions for data migrations when possible
- Document schema decisions in migration files
