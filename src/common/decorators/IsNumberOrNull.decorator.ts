/*
 * Copyright (c) 2026, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

/**
 * Accepts a finite `number` or `null`. Combine with `{ each: true }` to validate
 * arrays whose entries are `number | null` (e.g. capacity tiers where `null` =
 * Unlimited) — plain `@IsNumber` rejects `null`, dropping the Unlimited tier.
 */
export const IsNumberOrNull = (validationOptions?: ValidationOptions): PropertyDecorator => {
  return (object: object, propertyName: string | symbol): void => {
    registerDecorator({
      name: 'isNumberOrNull',
      target: object.constructor,
      propertyName: propertyName as string,
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return value === null || (typeof value === 'number' && Number.isFinite(value));
        },
        defaultMessage(args: ValidationArguments): string {
          return `${args.property} must be a number or null`;
        }
      }
    });
  };
};
