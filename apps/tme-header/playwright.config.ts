import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 120000,
  use: {
    baseURL: "http://127.0.0.1:3010",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run start:3010",
    url: "http://127.0.0.1:3010",
    reuseExistingServer: true,
    timeout: 120000,
  },
});
