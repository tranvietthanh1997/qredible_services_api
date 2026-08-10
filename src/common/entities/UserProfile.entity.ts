/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';

import { PlS3ResourceEntity } from './PlS3Resource.entity';
import { UserEntity } from './User.entity';

@Index('fk_user_profile_user', ['userId'], {})
@Index('fk_user_profile_pl_photo_s3_resource_id', ['plPhotoS3ResourceId'], {})
@Entity('user_profile')
export class UserProfileEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id'
  })
  id: number;

  @Column('bigint', { name: 'user_id' })
  userId: number;

  @Column('bigint', { name: 'photo_id', nullable: true })
  photoId: number;

  @Column('bigint', { name: 'pl_photo_s3_resource_id', nullable: true })
  plPhotoS3ResourceId: number;

  @Column('varchar', { name: 'first_name', nullable: true, length: 128 })
  firstName: string;

  @Column('varchar', { name: 'last_name', nullable: true, length: 128 })
  lastName: string;

  @Column('varchar', { name: 'full_name', nullable: true, length: 128 })
  fullName: string;

  @Column('date', { name: 'birthday', nullable: true })
  birthday: Date;

  @Column('varchar', { name: 'subtitle', nullable: true, length: 128 })
  subtitle: string;

  @Column('bigint', { name: 'language_id', nullable: true })
  languageId: number;

  @Column('bigint', { name: 'loc_country_id', nullable: true })
  locCountryId: number;

  @Column('varchar', { name: 'country', nullable: true })
  country: string;

  @Column('varchar', { name: 'phone', nullable: true, length: 32 })
  phone: string;

  @Column('varchar', { name: 'first_address', nullable: true, length: 256 })
  firstAddress: string;

  @Column('varchar', { name: 'second_address', nullable: true, length: 256 })
  secondAddress: string;

  @Column('bigint', { name: 'loc_city_id', nullable: true })
  locCityId: number;

  @Column('varchar', { name: 'city', nullable: true })
  city: string;

  @Column('bigint', { name: 'loc_state_id', nullable: true })
  locStateId: number;

  @Column('varchar', { name: 'state', nullable: true })
  state: string;

  @Column('varchar', { name: 'postal_code', nullable: true, length: 16 })
  postalCode: string;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)'
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'datetime',
    nullable: true
  })
  updatedAt: Date;

  @OneToOne(() => UserEntity, (user) => user.userProfile, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'user_id', referencedColumnName: 'id' }])
  user: UserEntity;

  @OneToOne(() => PlS3ResourceEntity, (plS3Resource) => plS3Resource.plPhotoS3Resource, {
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT'
  })
  @JoinColumn([{ name: 'pl_photo_s3_resource_id', referencedColumnName: 'id' }])
  plPhotoS3Resource: PlS3ResourceEntity;
}
