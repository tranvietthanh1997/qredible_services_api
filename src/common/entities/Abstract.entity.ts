/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { CreateDateColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export abstract class AbstractEntity<T> {
  constructor(partial?: Partial<T>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id'
  })
  public id: number;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)'
  })
  public createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'datetime',
    nullable: true
  })
  public updatedAt: Date;

  // https://orkhan.gitbook.io/typeorm/docs/decorator-reference#deletedatecolumn
  // @DeleteDateColumn({
  //   name: 'deleted_at',
  //   type: 'datetime',
  //   nullable: true
  // })
  // public deletedAt: Date;
}
