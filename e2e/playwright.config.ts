import { defineConfig, devices } from '@playwright/test'

import { BASE, BUNDLER, IS_CI, IS_DEV } from './utils/env.js'

const CLASSIC_PORT = 9080
const DEFAULT_THEME_PORT = 9081

const commandPart2 = BUNDLER === 'vite' ? '' : `-${BUNDLER}`

/**
 * Build the command that starts one of the two test sites
 *
 * @param prefix - The `docs` or `docs-default` script prefix / `docs` 或
 *   `docs-default` 脚本前缀
 * @returns The command to start the site / 启动站点的命令
 */
const createServerCommand = (prefix: string): string =>
  `pnpm ${prefix}:clean && pnpm ${prefix}:${
    IS_DEV ? 'dev' : 'build'
  }${commandPart2}${IS_DEV ? '' : ` && pnpm ${prefix}:serve`}`

export default defineConfig({
  testDir: 'tests',
  forbidOnly: IS_CI,
  reporter: IS_CI ? 'github' : 'line',
  retries: IS_CI ? 2 : 0,
  workers: IS_DEV ? 1 : undefined,
  projects: [
    {
      name: 'chromium',
      testDir: 'tests',
      testIgnore: '**/theme-default/**',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium-default-theme',
      testDir: 'tests/theme-default',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: `http://127.0.0.1:${DEFAULT_THEME_PORT}${BASE}`,
        colorScheme: 'light',
      },
    },
  ],
  use: {
    baseURL: `http://127.0.0.1:${CLASSIC_PORT}${BASE}`,
    trace: 'on-first-retry',
  },
  webServer: [
    {
      command: createServerCommand('docs'),
      url: `http://127.0.0.1:${CLASSIC_PORT}`,
      reuseExistingServer: !IS_CI,
    },
    {
      command: createServerCommand('docs-default'),
      url: `http://127.0.0.1:${DEFAULT_THEME_PORT}`,
      reuseExistingServer: !IS_CI,
    },
  ],
})
