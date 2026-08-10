/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
export class ConfigConstant {
  static readonly JWT_SECRET = 'jwt.secret';
  static readonly JWT_EXPIRES_IN = 'jwt.expiresIn';
  static readonly SERVER_ORIGIN = 'server.origin';
  static readonly SERVER_WS_NAMESPACE = 'server.websocketNamespace';

  static readonly PRODUCT_COA_COMMENT_QUEUE_NAME = 'queue.productCoaComment.name';
  static readonly PRODUCT_COA_COMMENT_QUEUE_CONSUMERS = 'queue.productCoaComment.consumers';
  static readonly PRODUCT_COA_COMMENT_QUEUE_AUTO_STARTUP = 'queue.productCoaComment.autoStartup';

  static readonly DOCUMENT_COMMENT_QUEUE_NAME = 'queue.documentComment.name';
  static readonly DOCUMENT_COMMENT_QUEUE_CONSUMERS = 'queue.documentComment.consumers';
  static readonly DOCUMENT_COMMENT_QUEUE_AUTO_STARTUP = 'queue.documentComment.autoStartup';

  static readonly COMMENT_QUEUE_NAME = 'queue.comment.name';
  static readonly COMMENT_QUEUE_CONSUMERS = 'queue.comment.consumers';
  static readonly COMMENT_QUEUE_AUTO_STARTUP = 'queue.comment.autoStartup';

  static readonly MIDDLEWARE_NOTIFICATION_QUEUE_NAME = 'middleware.queue.notification.name';

  static readonly CONVERSATION_QUEUE_NAME = 'queue.conversation.name';
  static readonly CONVERSATION_QUEUE_CONSUMERS = 'queue.conversation.consumers';
  static readonly CONVERSATION_QUEUE_AUTO_STARTUP = 'queue.conversation.autoStartup';

  static readonly TOPIC_QUEUE_NAME = 'queue.topic.name';
  static readonly TOPIC_QUEUE_CONSUMERS = 'queue.topic.consumers';
  static readonly TOPIC_QUEUE_AUTO_STARTUP = 'queue.topic.autoStartup';

  static readonly NOTIFICATION_QUEUE_NAME = 'queue.notification.name';
  static readonly NOTIFICATION_QUEUE_CONSUMERS = 'queue.notification.consumers';
  static readonly NOTIFICATION_QUEUE_AUTO_STARTUP = 'queue.notification.autoStartup';

  static readonly PRODUCT_ACTIVITY_QUEUE_NAME = 'queue.productActivity.name';
  static readonly PRODUCT_ACTIVITY_QUEUE_CONSUMERS = 'queue.productActivity.consumers';
  static readonly PRODUCT_ACTIVITY_QUEUE_AUTO_STARTUP = 'queue.productActivity.autoStartup';

  static readonly COA_QUEUE_NAME = 'queue.coa.name';
  static readonly COA_QUEUE_CONSUMERS = 'queue.coa.consumers';
  static readonly COA_QUEUE_AUTO_STARTUP = 'queue.coa.autoStartup';

  static readonly QUEUE_REMOVE_ON_COMPLETE = 'queue.defaultOptions.removeOnComplete';
  static readonly QUEUE_REMOVE_ON_FAIL = 'queue.defaultOptions.removeOnFail';
}
