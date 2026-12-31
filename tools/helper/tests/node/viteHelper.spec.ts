import path from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { App } from 'vuepress/core'

import {
  addViteConfig,
  addViteOptimizeDepsExclude,
  addViteOptimizeDepsInclude,
  addViteOptimizeDepsNeedsInterop,
  addViteSsrExternal,
  addViteSsrNoExternal,
} from '../../src/node/bundler/vite/index.js'

// oxlint-disable vitest/no-hooks -- environment stubs must be restored after each test

const __dirname = import.meta.dirname

const pnpmProjectDir = path.resolve(
  __dirname,
  '../__fixtures__/package-manager/config/pnpm',
)
const npmProjectDir = path.resolve(
  __dirname,
  '../__fixtures__/package-manager/lock-file/npm',
)

const createAppMock = (sourceDir: string): App =>
  ({
    dir: {
      source: () => sourceDir,
    },
    options: {
      bundler: { name: '@vuepress/bundler-vite' },
    },
  }) as unknown as App

const appMock = createAppMock(pnpmProjectDir)
const npmAppMock = createAppMock(npmProjectDir)

describe(addViteConfig, () => {
  it('should add vite config', () => {
    const config = {}

    addViteConfig(config, appMock, {})

    expect(config).toStrictEqual({
      viteOptions: {},
    })

    addViteConfig(config, appMock, {
      optimizeDeps: {
        include: ['vue'],
      },
    })

    expect(config).toStrictEqual({
      viteOptions: {
        optimizeDeps: {
          include: ['vue'],
        },
      },
    })
  })

  it('should merge array config', () => {
    const config = {}

    addViteConfig(config, appMock, {
      optimizeDeps: {
        include: ['vue'],
      },
    })

    addViteConfig(config, appMock, {
      optimizeDeps: {
        include: ['vue-router'],
      },
    })

    expect(config).toStrictEqual({
      viteOptions: {
        optimizeDeps: {
          include: ['vue', 'vue-router'],
        },
      },
    })
  })
})

describe(addViteOptimizeDepsInclude, () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('should add optimizeDeps.include config', () => {
    vi.stubEnv('FORCE_OPTIMIZE_DEPS', undefined)

    const config = {}

    addViteOptimizeDepsInclude(config, appMock, 'vue')

    expect(config).toStrictEqual({
      viteOptions: {
        optimizeDeps: {
          include: ['vue'],
        },
      },
    })

    addViteOptimizeDepsInclude(config, appMock, ['vue-router'])

    expect(config).toStrictEqual({
      viteOptions: {
        optimizeDeps: {
          include: ['vue', 'vue-router'],
        },
      },
    })
  })

  it('should skip deep dependencies of pnpm projects by default', () => {
    vi.stubEnv('FORCE_OPTIMIZE_DEPS', undefined)

    const config = {}

    addViteOptimizeDepsInclude(config, appMock, 'vue', true)

    expect(config).toStrictEqual({})
  })

  it('should add deep dependencies when FORCE_OPTIMIZE_DEPS is enabled', () => {
    vi.stubEnv('FORCE_OPTIMIZE_DEPS', 'true')

    const config = {}

    addViteOptimizeDepsInclude(config, appMock, 'vue', true)

    expect(config).toStrictEqual({
      viteOptions: {
        optimizeDeps: {
          include: ['vue'],
        },
      },
    })
  })

  it.each(['', '0', 'false', 'FALSE', ' false '])(
    'should treat FORCE_OPTIMIZE_DEPS=%j as disabled',
    (value) => {
      vi.stubEnv('FORCE_OPTIMIZE_DEPS', value)

      const config = {}

      addViteOptimizeDepsInclude(config, appMock, 'vue')

      expect(config).toStrictEqual({})

      const deepConfig = {}

      addViteOptimizeDepsInclude(deepConfig, appMock, 'vue', true)

      expect(deepConfig).toStrictEqual({})
    },
  )

  it('should detect the package manager from the app source directory', () => {
    vi.stubEnv('FORCE_OPTIMIZE_DEPS', undefined)

    const config = {}

    addViteOptimizeDepsInclude(config, npmAppMock, 'vue', true)

    expect(config).toStrictEqual({
      viteOptions: {
        optimizeDeps: {
          include: ['vue'],
        },
      },
    })
  })
})

describe(addViteOptimizeDepsExclude, () => {
  it('should add optimizeDeps.exclude config', () => {
    const config = {}

    addViteOptimizeDepsExclude(config, appMock, 'vue')

    expect(config).toStrictEqual({
      viteOptions: {
        optimizeDeps: {
          exclude: ['vue'],
        },
      },
    })

    addViteOptimizeDepsExclude(config, appMock, ['vue-router'])

    expect(config).toStrictEqual({
      viteOptions: {
        optimizeDeps: {
          exclude: ['vue', 'vue-router'],
        },
      },
    })
  })
})

describe(addViteOptimizeDepsNeedsInterop, () => {
  it('should add optimizeDeps.needsInterop config', () => {
    const config = {}

    addViteOptimizeDepsNeedsInterop(config, appMock, 'vue')

    expect(config).toStrictEqual({
      viteOptions: {
        optimizeDeps: {
          needsInterop: ['vue'],
        },
      },
    })

    addViteOptimizeDepsNeedsInterop(config, appMock, ['vue-router'])

    expect(config).toStrictEqual({
      viteOptions: {
        optimizeDeps: {
          needsInterop: ['vue', 'vue-router'],
        },
      },
    })
  })
})

describe(addViteSsrExternal, () => {
  it('should add ssr.external config', () => {
    const config = {}

    addViteSsrExternal(config, appMock, 'vue')

    expect(config).toStrictEqual({
      viteOptions: {
        ssr: {
          external: ['vue'],
        },
      },
    })

    addViteSsrExternal(config, appMock, ['vue-router'])

    expect(config).toStrictEqual({
      viteOptions: {
        ssr: {
          external: ['vue', 'vue-router'],
        },
      },
    })
  })
})

describe(addViteSsrNoExternal, () => {
  it('should add ssr.noExternal config', () => {
    const config = {}

    addViteSsrNoExternal(config, appMock, 'vue')

    expect(config).toStrictEqual({
      viteOptions: {
        ssr: {
          noExternal: ['vue'],
        },
      },
    })

    addViteSsrNoExternal(config, appMock, ['vue-router'])

    expect(config).toStrictEqual({
      viteOptions: {
        ssr: {
          noExternal: ['vue', 'vue-router'],
        },
      },
    })
  })
})
