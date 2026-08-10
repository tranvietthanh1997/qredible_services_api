/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { DatabaseManager } from '../utils/DatabaseManager';

module.exports = async () => {
  const connection = null;
  try {
    const databaseManager = await DatabaseManager.getInstance();
    await databaseManager.createTestDatabase();
    await databaseManager.cleanDatabase();
    await databaseManager.seedTestDatabase();
    console.log('Global setup run successfully!');
  } catch (error) {
    console.log(error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.close();
    }
    if (global.typeormMetadataArgsStorage) {
      delete global.typeormMetadataArgsStorage;
    }
  }
};
