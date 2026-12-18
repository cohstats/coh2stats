import { defineConfig, devices } from "@playwright/test";
import { loadEnvConfig } from "@next/env";

/**
 * Playwright e2e config for the web app.
 *
 * The suite drives a production build (`next build` + `next start`) in Chromium against the
 * real production backends (Firestore, cloud functions, Relic API). See README "Running e2e locally".
 */

// Load .env.local / .env the same way `next build` / `next start` do, so the check below
// sees NEXT_PUBLIC_FIREBASE_CONFIG when it lives only in the git-ignored env file.
loadEnvConfig(__dirname, false, { info: () => {}, error: console.error });

if (!process.env.NEXT_PUBLIC_FIREBASE_CONFIG) {
  throw new Error(
    "NEXT_PUBLIC_FIREBASE_CONFIG is not set. The e2e suite needs the Firebase web config to build " +
      "and run the app. Locally, put it in packages/web/.env.local; in CI, add the " +
      "NEXT_PUBLIC_FIREBASE_CONFIG repository secret.",
  );
}

const isCI = !!process.env.CI;
const port = Number(process.env.E2E_PORT || 3100);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  outputDir: "./test-results",
  fullyParallel: false,
  forbidOnly: isCI,
  // Production backends can be slow or briefly unavailable; retry in CI only.
  retries: isCI ? 2 : 0,
  // Keep parallelism low (CI and locally) so the suite doesn't hammer the production backends.
  workers: 2,
  reporter: isCI
    ? [["github"], ["list"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  // Generous timeouts: every page loads live data from production backends.
  timeout: 90_000,
  expect: { timeout: 30_000 },
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    actionTimeout: 20_000,
    navigationTimeout: 60_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    // In CI the build runs in a separate workflow step, so only start the server here.
    command: isCI ? `yarn start -p ${port}` : `yarn build && yarn start -p ${port}`,
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 600_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
