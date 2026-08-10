/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import * as path from 'path';
import { v4 as uuid } from 'uuid';

import { DocumentExtension } from '~common/enums';

// S3 Bucket folder structure for Q-Platform
export class S3StorageHelper {
  static readonly BASE_DIR = 'q-configurator';
  static readonly CONVERSATION_DIR = 'conversation';
  static readonly TOPIC_DIR = 'topic';
  static readonly SCREENSHOT_UPLOAD_DIR = 'predefined-sources';
  static readonly COMMENT_DIR = 'comment';
  static readonly MESSAGE_DIR = 'message';
  static readonly TEMP_DIR = 'temp';
  private static readonly INVALID_KEY_CHARS_REGEX =
    /[\\\{\}\^\%\`\[\]\"\>\~\<\#\|\&\$\@\=\;\:\+\,\?]|[^ -~]|[\x00-\x1F\x7F]/g;

  /**
   * ```[qredible_bucket]/platform/conversation/<plConversationId>/message/<plMessageId>/objectKey```
   */
  static buildMessageAttachmentPath(plConversationId: number, plMessageId: number, objectKey: string): string {
    return `${this.BASE_DIR}/${this.CONVERSATION_DIR}/${plConversationId}/${
      this.MESSAGE_DIR
    }/${plMessageId}/${path.basename(objectKey)}`;
  }

  static buildCommentAttachmentPath(plTopicId: number, plCommentId: number, objectKey: string): string {
    return `${this.BASE_DIR}/${this.TOPIC_DIR}/${plTopicId}/${
      this.COMMENT_DIR
    }/${plCommentId}/${path.basename(objectKey)}`;
  }

  static normalizeString(str: string): string {
    let normalizedStr = str.replace(this.INVALID_KEY_CHARS_REGEX, '');
    normalizedStr = normalizedStr.replace(/\s+/g, '_');

    return normalizedStr;
  }

  static getS3ResourceExtension(objectKey: string): DocumentExtension {
    return path.extname(objectKey).replace('.', '').toUpperCase() as DocumentExtension;
  }

  static buildScreenshotUploadKeyPath(screenshotUploadKey: string): string {
    const extension = path.extname(screenshotUploadKey);
    return `${this.BASE_DIR}/${this.SCREENSHOT_UPLOAD_DIR}/${uuid()}${extension}`;
  }
}
