/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import * as config from 'config';
import * as fs from 'fs';

import { ConfigConstant } from '~common/constants/Config.constant';

export class ConfigManager {
  static getS3TempFolder(): string {
    return process.env.AWS_S3_TEMP_FOLDER || config.get('aws.s3').tempFolder;
  }

  static getTempDir(): string {
    const temDirPath = process.env.TEMP_DIR || config.get('server').tempDir;
    // Create temp folder if not exist
    if (!fs.existsSync(temDirPath)) {
      fs.mkdirSync(temDirPath, { recursive: true });
    }
    return temDirPath;
  }

  static getSharedDir(): string {
    const sharedDir = config.get('server').sharedDir;
    // Create shared dir if not exist
    if (!fs.existsSync(sharedDir)) {
      fs.mkdirSync(sharedDir, { recursive: true });
    }
    return sharedDir;
  }

  static getAppApiUrl(): string {
    return `${config.get('app').appUrl}/api`;
  }

  static getJwtSecretKey(): string {
    return config.get(ConfigConstant.JWT_SECRET);
  }

  static getJwtExpiresIn(): string | number {
    return config.get(ConfigConstant.JWT_EXPIRES_IN);
  }

  static getServerOrigin(): string {
    return config.get(ConfigConstant.SERVER_ORIGIN);
  }

  static getServerWsNamespace(): string {
    return config.get(ConfigConstant.SERVER_WS_NAMESPACE);
  }

  static getProductCoaCommentQueueName(): string {
    return config.get(ConfigConstant.PRODUCT_COA_COMMENT_QUEUE_NAME);
  }

  static getProductCoaCommentQueueConsumers(): number {
    return config.get(ConfigConstant.PRODUCT_COA_COMMENT_QUEUE_CONSUMERS);
  }

  static getProductCoaCommentQueueAutoStartup(): boolean {
    return config.get(ConfigConstant.PRODUCT_COA_COMMENT_QUEUE_AUTO_STARTUP);
  }

  static getDocumentCommentQueueName(): string {
    return config.get(ConfigConstant.DOCUMENT_COMMENT_QUEUE_NAME);
  }

  static getDocumentCommentQueueConsumers(): number {
    return config.get(ConfigConstant.DOCUMENT_COMMENT_QUEUE_CONSUMERS);
  }

  static getDocumentCommentQueueAutoStartup(): boolean {
    return config.get(ConfigConstant.DOCUMENT_COMMENT_QUEUE_AUTO_STARTUP);
  }

  static getCommentQueueName(): string {
    return config.get(ConfigConstant.COMMENT_QUEUE_NAME);
  }

  static getCommentQueueConsumers(): number {
    return config.get(ConfigConstant.COMMENT_QUEUE_CONSUMERS);
  }

  static getCommentQueueAutoStartup(): boolean {
    return config.get(ConfigConstant.COMMENT_QUEUE_AUTO_STARTUP);
  }

  static getConversationQueueName(): string {
    return config.get(ConfigConstant.CONVERSATION_QUEUE_NAME);
  }

  static getConversationQueueConsumers(): number {
    return config.get(ConfigConstant.CONVERSATION_QUEUE_CONSUMERS);
  }

  static getConversationQueueAutoStartup(): boolean {
    return config.get(ConfigConstant.CONVERSATION_QUEUE_AUTO_STARTUP);
  }

  static getTopicQueueName(): string {
    return config.get(ConfigConstant.TOPIC_QUEUE_NAME);
  }

  static getTopicQueueConsumers(): number {
    return config.get(ConfigConstant.TOPIC_QUEUE_CONSUMERS);
  }

  static getTopicQueueAutoStartup(): boolean {
    return config.get(ConfigConstant.TOPIC_QUEUE_AUTO_STARTUP);
  }

  static getNotificationQueueName(): string {
    return config.get(ConfigConstant.NOTIFICATION_QUEUE_NAME);
  }

  static getNotificationQueueConsumers(): number {
    return config.get(ConfigConstant.NOTIFICATION_QUEUE_CONSUMERS);
  }

  static getNotificationQueueAutoStartup(): boolean {
    return config.get(ConfigConstant.NOTIFICATION_QUEUE_AUTO_STARTUP);
  }

  static getProductActivityQueueName(): string {
    return config.get(ConfigConstant.PRODUCT_ACTIVITY_QUEUE_NAME);
  }

  static getProductActivityQueueConsumers(): number {
    return config.get(ConfigConstant.PRODUCT_ACTIVITY_QUEUE_CONSUMERS);
  }

  static getProductActivityQueueAutoStartup(): boolean {
    return config.get(ConfigConstant.PRODUCT_ACTIVITY_QUEUE_AUTO_STARTUP);
  }

  static getCoaQueueName(): string {
    return config.get(ConfigConstant.COA_QUEUE_NAME);
  }

  static getCoaQueueConsumers(): number {
    return config.get(ConfigConstant.COA_QUEUE_CONSUMERS);
  }

  static getCoaQueueAutoStartup(): boolean {
    return config.get(ConfigConstant.COA_QUEUE_AUTO_STARTUP);
  }

  static getMiddlewareNotificationQueueName(): string {
    return config.get(ConfigConstant.MIDDLEWARE_NOTIFICATION_QUEUE_NAME);
  }

  static getQueueRemoveOnComplete(): number {
    return +config.get(ConfigConstant.QUEUE_REMOVE_ON_COMPLETE);
  }

  static getQueueRemoveOnFail(): number {
    return +config.get(ConfigConstant.QUEUE_REMOVE_ON_FAIL);
  }

  static getDefaultQueueJobOptions(): { removeOnComplete: number; removeOnFail: number } {
    return {
      removeOnComplete: ConfigManager.getQueueRemoveOnComplete(),
      removeOnFail: ConfigManager.getQueueRemoveOnFail()
    };
  }
}
