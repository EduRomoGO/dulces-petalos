import { test as base } from "@playwright/test";
import { startApp } from "./app";
import { type FakeApi, startFakeApi } from "./fake-api/fake-api";

export { expect } from "@playwright/test";

/** Gives each test its own fake API and its own application that reads from it. */
export const test = base.extend<{ api: FakeApi }>({
  api: async ({}, provide) => {
    const api = await startFakeApi();
    await provide(api);
    await api.stop();
  },
  baseURL: async ({ api }, provide, testInfo) => {
    const app = await startApp(api.url);
    await provide(app.url);
    await testInfo.attach("Application log", { body: await app.stop() });
  },
});
