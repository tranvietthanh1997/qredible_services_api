/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */

import { AppFactory } from '@test/factories/app';
import { DefaultClient } from '@test/generated';

describe('App Controller', () => {
  let appFactory: AppFactory;

  beforeAll(async () => {
    appFactory = await AppFactory.new();
  });

  afterAll(async () => {
    await appFactory.close();
  });

  describe('GET /', () => {
    it('should response message', async () => {
      const response = await DefaultClient.mainControllerGetInfo();
      expect(response).toBeDefined();
      expect(response).toEqual('Qredible Services API');
    });
  });
});
