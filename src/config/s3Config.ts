/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import * as AWS from 'aws-sdk';
import * as config from 'config';

const awsConfig = config.get('aws');
const s3Option: AWS.S3.Types.ClientConfiguration = {
  s3ForcePathStyle: true,
  signatureVersion: 'v4',
  params: {
    Bucket: process.env.S3_BUCKET_NAME || awsConfig.s3.bucketName
  },
  region: process.env.AWS_REGION || awsConfig.region
};

export = s3Option;
