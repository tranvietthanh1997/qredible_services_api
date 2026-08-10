/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
export class ThreadHelper {
  static async sleep(millis): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, millis));
  }
}
