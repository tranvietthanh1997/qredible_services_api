/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

export type Nullable<T> = T | null;

export type Optional<T> = T | undefined;

export type RelationInner<T, Key, Depth extends number, CurrentDepthArray extends unknown[]> = Key extends keyof T &
  string
  ? // eslint-disable-next-line @typescript-eslint/ban-types
    T[Key] extends Function | string | number | symbol
    ? never
    :
        | Key
        | (CurrentDepthArray['length'] extends Depth
            ? never
            : `${Key}.${RelationInner<
                T[Key] extends (infer R)[] ? R : T[Key],
                keyof (T[Key] extends (infer R)[] ? R : T[Key]),
                Depth,
                [unknown, ...CurrentDepthArray]
              >}`)
  : never;
export type Relation<T, Depth extends number> = RelationInner<T, keyof T, Depth, []>;
