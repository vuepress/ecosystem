import type { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import { createPackageJson } from '../../src/flow/createPackageJson.js'
import { en } from '../../src/i18n/en.js'

type ExecSync = typeof execSync

interface InputConfig {
  message: string
  validate?: (value: string) => boolean | string | Promise<string | boolean>
}

const { checkYarnClassicMock, execSyncMock, inputMock } = vi.hoisted(() => ({
  checkYarnClassicMock: vi.fn<() => boolean>(),
  execSyncMock: vi.fn<(command: string) => string>(),
  inputMock: vi.fn<(config: InputConfig) => Promise<string>>(),
}))

vi.mock(import('node:child_process'), () => ({
  execSync: execSyncMock as unknown as ExecSync,
}))

vi.mock(import('@inquirer/prompts'), () => ({ input: inputMock }))

vi.mock(import('../../src/utils/checkYarnClassic.js'), () => ({
  checkYarnClassic: checkYarnClassicMock,
}))

const mockAnswers = (): void => {
  inputMock.mockResolvedValueOnce('my-vuepress-site')
  inputMock.mockResolvedValueOnce('A VuePress site')
  inputMock.mockResolvedValueOnce('0.0.1')
  inputMock.mockResolvedValueOnce('MIT')
}

const getVersionValidate = (): NonNullable<InputConfig['validate']> => {
  const config = inputMock.mock.calls.find(
    ([inputConfig]) => inputConfig.message === en.question.version,
  )?.[0]

  if (!config?.validate) throw new Error('version validator is missing')

  return config.validate
}

const createTargetDir = (): string =>
  mkdtempSync(path.join(tmpdir(), 'create-vuepress-'))

const PROTOCOL_REG = /^(?:catalog|workspace):/u
const SEMVER_RANGE_REG = /^(?:[~^])?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u

describe(createPackageJson, () => {
  it('should write package.json', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'pnpm',
        preset: 'docs',
        targetDir,
        theme: '@vuepress/theme-default',
      })

      const packageJson = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as Record<string, unknown>

      expect(packageJson.name).toBe('my-vuepress-site')
      expect(packageJson.version).toBe('0.0.1')
      expect(packageJson.devDependencies).toHaveProperty(
        '@vuepress/theme-default',
      )
      expect(packageJson.devDependencies).not.toHaveProperty(
        '@vuepress/theme-classic',
      )
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should write the classic theme for the blog preset', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'pnpm',
        preset: 'blog',
        targetDir,
        theme: '@vuepress/theme-classic',
      })

      const packageJson = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as Record<string, unknown>

      expect(packageJson.devDependencies).toHaveProperty(
        '@vuepress/theme-classic',
      )
      expect(packageJson.devDependencies).toHaveProperty(
        '@vuepress/plugin-blog',
      )
      expect(packageJson.devDependencies).not.toHaveProperty(
        '@vuepress/theme-default',
      )
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  // The CLI templates the versions of these dependencies from its own
  // manifest, which uses the pnpm-only `workspace:` and `catalog:` protocols
  // inside the monorepo. Writing them as-is makes the generated project
  // impossible to install with npm or yarn.
  it('should write installable dependency versions', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()

      await createPackageJson({
        bundler: 'webpack',
        locale: en,
        packageManager: 'npm',
        preset: 'blog',
        targetDir,
        theme: '@vuepress/theme-classic',
      })

      const { devDependencies } = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as { devDependencies: Record<string, string> }

      expect(Object.keys(devDependencies).length).toBeGreaterThan(0)

      for (const [name, specifier] of Object.entries(devDependencies)) {
        expect(
          specifier,
          `\`${name}\` still uses a pnpm-only protocol: \`${specifier}\`.`,
        ).not.toMatch(PROTOCOL_REG)
        expect(
          specifier,
          `\`${name}\` is not a semver range: \`${specifier}\`.`,
        ).toMatch(SEMVER_RANGE_REG)
      }

      expect(devDependencies).toHaveProperty('@vuepress/theme-classic')
      expect(devDependencies).toHaveProperty('@vuepress/plugin-blog')
      expect(devDependencies).toHaveProperty('sass-loader')
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should not replace npm, which ships with Node.js', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'npm',
        preset: 'docs',
        targetDir,
        theme: '@vuepress/theme-default',
      })

      expect(execSyncMock).not.toHaveBeenCalled()
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should pin the package manager version in use', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      mockAnswers()
      execSyncMock.mockReturnValue('4.5.0\n')

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'yarn',
        preset: 'docs',
        targetDir,
        theme: '@vuepress/theme-default',
      })

      const packageJson = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as Record<string, unknown>

      expect(packageJson.packageManager).toBe('yarn@4.5.0')
      // Only the version probe may run: scaffolding must not install
      // dependencies before the registry and the workspace config are ready.
      expect(execSyncMock).toHaveBeenCalledTimes(1)
      expect(execSyncMock).toHaveBeenNthCalledWith(
        1,
        'yarn --version',
        expect.objectContaining({ cwd: targetDir, encoding: 'utf-8' }),
      )
      expect(
        execSyncMock.mock.calls.some(([command]) =>
          command.includes('corepack'),
        ),
      ).toBe(false)
      expect(warnSpy).not.toHaveBeenCalled()
    } finally {
      warnSpy.mockRestore()
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should pin pnpm without probing anything else', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()
      execSyncMock.mockReturnValue('12.25.1\n')

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'pnpm',
        preset: 'docs',
        targetDir,
        theme: '@vuepress/theme-default',
      })

      const packageJson = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as Record<string, unknown>

      expect(packageJson.packageManager).toBe('pnpm@12.25.1')
      expect(execSyncMock).toHaveBeenCalledTimes(1)
      expect(execSyncMock.mock.calls[0]?.[0]).toBe('pnpm --version')
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should use npx for Yarn Classic projects', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()
      execSyncMock.mockReturnValue('1.22.22\n')

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'yarn',
        preset: 'docs',
        targetDir,
        theme: '@vuepress/theme-default',
      })

      const { scripts } = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as { scripts: Record<string, string> }

      expect(scripts['docs:update-package']).toBe('npx vp-update')
      expect(checkYarnClassicMock).not.toHaveBeenCalled()
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should use yarn dlx for Yarn Berry projects', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()
      execSyncMock.mockReturnValue('4.5.0\n')

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'yarn',
        preset: 'docs',
        targetDir,
        theme: '@vuepress/theme-default',
      })

      const { scripts } = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as { scripts: Record<string, string> }

      expect(scripts['docs:update-package']).toBe('yarn dlx vp-update')
      expect(checkYarnClassicMock).not.toHaveBeenCalled()
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should use npx when Yarn Classic is detected without a version', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()
      execSyncMock.mockImplementation(() => {
        throw new Error('yarn: not found')
      })
      checkYarnClassicMock.mockReturnValue(true)

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'yarn',
        preset: 'docs',
        targetDir,
        theme: '@vuepress/theme-default',
      })

      const { scripts } = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as { scripts: Record<string, string> }

      expect(scripts['docs:update-package']).toBe('npx vp-update')
      expect(checkYarnClassicMock).toHaveBeenCalledWith(targetDir)
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should keep yarn dlx when Yarn is not detected as Classic', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()
      execSyncMock.mockImplementation(() => {
        throw new Error('yarn: not found')
      })
      checkYarnClassicMock.mockReturnValue(false)

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'yarn',
        preset: 'docs',
        targetDir,
        theme: '@vuepress/theme-default',
      })

      const { scripts } = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as { scripts: Record<string, string> }

      expect(scripts['docs:update-package']).toBe('yarn dlx vp-update')
      expect(checkYarnClassicMock).toHaveBeenCalledWith(targetDir)
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should skip pinning when the version cannot be detected', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      mockAnswers()
      execSyncMock.mockImplementation(() => {
        throw new Error('pnpm: not found')
      })

      await expect(
        createPackageJson({
          bundler: 'vite',
          locale: en,
          packageManager: 'pnpm',
          preset: 'docs',
          targetDir,
          theme: '@vuepress/theme-default',
        }),
      ).resolves.toBeUndefined()

      const packageJson = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as Record<string, unknown>

      expect(packageJson.packageManager).toBeUndefined()
      expect(execSyncMock).toHaveBeenCalledTimes(1)
      expect(execSyncMock.mock.calls[0]?.[0]).toBe('pnpm --version')
      expect(warnSpy).not.toHaveBeenCalled()
    } finally {
      warnSpy.mockRestore()
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should accept multi-digit prerelease versions', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'npm',
        preset: 'docs',
        targetDir,
        theme: '@vuepress/theme-default',
      })

      const validate = getVersionValidate()

      expect(validate('1.0.0')).toBe(true)
      expect(validate('1.0.0-beta.1')).toBe(true)
      expect(validate('1.0.0-beta.10')).toBe(true)
      expect(validate('2.0.0-rc.142')).toBe(true)
      expect(validate('1.0')).toBe(en.error.version)
      expect(validate('1.0.0-beta')).toBe(en.error.version)
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })
})
