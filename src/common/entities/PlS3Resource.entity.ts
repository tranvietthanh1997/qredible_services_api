/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Column, Entity, OneToOne } from 'typeorm';

import { AbstractEntity } from './Abstract.entity';
import { PlSourceEntity } from './PlSource.entity';
import { UserProfileEntity } from './UserProfile.entity';

@Entity('pl_s3_resource')
export class PlS3ResourceEntity extends AbstractEntity<PlS3ResourceEntity> {
  @Column('varchar', { name: 'bucket_name', length: 256 })
  bucketName: string;

  @Column('varchar', { name: 'object_name', nullable: true, length: 256 })
  objectName: string;

  @Column('varchar', { name: 'object_key', length: 1024 })
  objectKey: string;

  @Column('varchar', { name: 'version_id', nullable: true, length: 32 })
  versionId: string;

  @OneToOne(() => UserProfileEntity, (userProfile) => userProfile.plPhotoS3Resource)
  plPhotoS3Resource: UserProfileEntity;

  @OneToOne(() => PlSourceEntity, (plSource) => plSource.plScreenshotS3Resource)
  plSource: PlSourceEntity;
}
