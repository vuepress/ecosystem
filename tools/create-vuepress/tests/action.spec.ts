// oxlint-disable vitest/no-hooks -- the spawn mock and temporary directories are reset after each test
import type { execSync, spawn, spawnSync } from 'node:child_process'
import { EventEmitter } from 'node:events'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import type { Command } from 'commander'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  getThemeCommandArgs,
  getThemePackageName,
  mainAction,
  resolveTheme,
  startDevServer,
} from '../src/action.js'
import { en } from '../src/i18n/en.js'
import type { getLanguage } from '../src/i18n/index.js'
import { zh } from '../src/i18n/zh.js'
import type { getPackageManager } from '../src/utils/getPackageManager.js'

type SpawnSync = typeof spawnSync
type Spawn = typeof spawn
type ExecSync = typeof execSync

const {
  confirmMock,
  createPackageJsonMock,
  execSyncMock,
  generateTemplateMock,
  getLanguageMock,
  getPackageManagerMock,
  spawnMock,
  spawnSyncMock,
} = vi.hoisted(() => ({
  confirmMock: vi.fn<(options?: unknown) => Promise<boolean>>(),
  createPackageJsonMock: vi.fn<(options: unknown) => Promise<void>>(() =>
    Promise.resolve(),
  ),
  execSyncMock: vi.fn<(command: string, options?: unknown) => string>(() => ''),
  generateTemplateMock: vi.fn<(options: unknown) => Promise<void>>(() =>
    Promise.resolve(),
  ),
  getLanguageMock: vi.fn<typeof getLanguage>(),
  getPackageManagerMock: vi.fn<typeof getPackageManager>(),
  spawnMock:
    vi.fn<
      (command: string, args?: string[], options?: unknown) => EventEmitter
    >(),
  spawnSyncMock: vi.fn<
    (command: string, options?: unknown) => { status: number }
  >(() => ({ status: 0 })),
}))

vi.mock(import('../src/i18n/index.js'), () => ({
  getLanguage: getLanguageMock,
}))

vi.mock(import('../src/utils/getPackageManager.js'), () => ({
  getPackageManager: getPackageManagerMock,
}))

vi.mock(import('@inquirer/prompts'), () => ({
  confirm: confirmMock,
  select: vi.fn<() => Promise<never>>(),
}))

vi.mock(import('../src/flow/index.js'), () => ({
  createPackageJson: createPackageJsonMock,
  generateTemplate: generateTemplateMock,
}))

vi.mock(import('node:child_process'), () => ({
  execSync: execSyncMock as unknown as ExecSync,
  spawn: spawnMock as unknown as Spawn,
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

const getSpawnExpectation = (): [string, string[]] =>
  process.platform === 'win32'
    ? ['pnpm run docs:dev', []]
    : ['pnpm', ['run', 'docs:dev']]

const createChildProcess = (): EventEmitter =>
  // child processes are Node.js EventEmitters
  // oxlint-disable-next-line unicorn/prefer-event-target
  new EventEmitter()

describe(getThemeCommandArgs, () => {
  it('should delegate through yarn dlx on Yarn Berry', () => {
    expect(
      getThemeCommandArgs('yarn', 'vuepress-theme-hope', 'my-site', false),
    ).toStrictEqual(['dlx', 'create-vuepress-theme-hope', 'my-site'])
  })

  it('should delegate through yarn create on Yarn Classic', () => {
    expect(
      getThemeCommandArgs('yarn', 'vuepress-theme-hope', 'my-site', true),
    ).toStrictEqual(['create', 'vuepress-theme-hope', 'my-site'])
  })

  it.each(['npm', 'pnpm'] as const)(
    'should delegate through create with %s',
    (packageManager) => {
      expect(
        getThemeCommandArgs(
          packageManager,
          'vuepress-theme-hope',
          'my-site',
          true,
        ),
      ).toStrictEqual(['create', 'vuepress-theme-hope', 'my-site'])
    },
  )

  it('should quote the target directory on Windows', () => {
    expect(
      getThemeCommandArgs(
        'pnpm',
        'vuepress-theme-hope',
        String.raw`C:\my site`,
        false,
        'win32',
      ),
    ).toStrictEqual(['create', 'vuepress-theme-hope', String.raw`"C:\my site"`])
  })
})

describe(getThemePackageName, () => {
  it('should default to the default theme', () => {
    expect(getThemePackageName(undefined)).toBe('@vuepress/theme-default')
    expect(getThemePackageName('default')).toBe('@vuepress/theme-default')
  })

  it('should keep the classic theme', () => {
    expect(getThemePackageName('classic')).toBe('@vuepress/theme-classic')
  })

  it('should fall back to the default theme for an unsupported theme', () => {
    expect(getThemePackageName('vuepress-theme-foo')).toBe(
      '@vuepress/theme-default',
    )
  })
})

describe(resolveTheme, () => {
  it('should not warn for a theme the scaffold can generate', () => {
    expect(resolveTheme(undefined, en)).toStrictEqual({
      packageName: '@vuepress/theme-default',
    })
    expect(resolveTheme('classic', en)).toStrictEqual({
      packageName: '@vuepress/theme-classic',
    })
  })

  it('should warn when the scaffold does not support the requested theme', () => {
    expect(resolveTheme('vuepress-theme-foo', en)).toStrictEqual({
      packageName: '@vuepress/theme-default',
      warning: en.error.unsupportedTheme('@vuepress/theme-default'),
    })
  })

  it('should use the message of the selected language', () => {
    expect(resolveTheme('vuepress-theme-foo', zh).warning).toBe(
      zh.error.unsupportedTheme('@vuepress/theme-default'),
    )
  })
})

describe(mainAction, () => {
  const tempDirs: string[] = []

  const createTempDir = (): string => {
    const dir = mkdtempSync(path.join(tmpdir(), 'create-vuepress-'))

    tempDirs.push(dir)

    return dir
  }

  afterEach(() => {
    vi.clearAllMocks()
    spawnMock.mockReset()

    for (const dir of tempDirs.splice(0))
      rmSync(dir, { recursive: true, force: true })
  })

  it.each<[string, { theme?: string }]>([
    ['[dir]', { theme: 'hope' }],
    ['', { theme: 'hope' }],
    ['[dir]', {}],
    ['', {}],
  ])(
    'should reject the placeholder target dir %j with %o before delegating to the theme',
    async (targetDir, options) => {
      getLanguageMock.mockResolvedValue({ lang: 'en', locale: en })
      getPackageManagerMock.mockResolvedValue('pnpm')

      const error = vi.fn<(message: string) => never>((message) => {
        throw new Error(message)
      })

      await expect(
        mainAction.call({ error } as unknown as Command, targetDir, options),
      ).rejects.toThrow(en.error.dirMissing('pnpm'))

      expect(spawnSyncMock).not.toHaveBeenCalled()
    },
  )

  it('should delegate a valid target dir to the theme scaffold', async () => {
    getLanguageMock.mockResolvedValue({ lang: 'en', locale: en })
    getPackageManagerMock.mockResolvedValue('pnpm')

    await mainAction.call(
      { error: vi.fn<(message: string) => never>() } as unknown as Command,
      'my-site',
      { theme: 'hope' },
    )

    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm',
      ['create', 'vuepress-theme-hope', 'my-site'],
      { stdio: 'inherit', shell: false },
    )
  })

  it('should reject a target path that is an existing file', async () => {
    getLanguageMock.mockResolvedValue({ lang: 'en', locale: en })
    getPackageManagerMock.mockResolvedValue('pnpm')

    const targetDirPath = path.join(createTempDir(), 'README.md')

    writeFileSync(targetDirPath, '# existing file')

    const error = vi.fn<(message: string) => never>((message) => {
      throw new Error(message)
    })

    await expect(
      mainAction.call({ error } as unknown as Command, targetDirPath, {
        bundler: 'vite',
        preset: 'docs',
      }),
    ).rejects.toThrow(en.error.dirNotDirectory(targetDirPath))

    expect(error).toHaveBeenCalledWith(en.error.dirNotDirectory(targetDirPath))
    expect(createPackageJsonMock).not.toHaveBeenCalled()
    expect(spawnSyncMock).not.toHaveBeenCalled()
  })

  it('should reject a non-empty target directory', async () => {
    getLanguageMock.mockResolvedValue({ lang: 'en', locale: en })
    getPackageManagerMock.mockResolvedValue('pnpm')

    const targetDirPath = createTempDir()

    writeFileSync(path.join(targetDirPath, 'README.md'), '# existing file')

    const error = vi.fn<(message: string) => never>((message) => {
      throw new Error(message)
    })

    await expect(
      mainAction.call({ error } as unknown as Command, targetDirPath, {
        bundler: 'vite',
        preset: 'docs',
      }),
    ).rejects.toThrow(en.error.dirNotEmpty(targetDirPath))

    expect(error).toHaveBeenCalledWith(en.error.dirNotEmpty(targetDirPath))
    expect(createPackageJsonMock).not.toHaveBeenCalled()
  })

  it('should preview the generated project with inherited stdio and resolve on Ctrl+C', async () => {
    getLanguageMock.mockResolvedValue({ lang: 'en', locale: en })
    getPackageManagerMock.mockResolvedValue('pnpm')
    confirmMock.mockResolvedValue(true)

    const targetDirPath = createTempDir()
    const childProcess = createChildProcess()

    spawnMock.mockReturnValue(childProcess)

    const error = vi.fn<(message: string) => never>((message) => {
      throw new Error(message)
    })

    const promise = mainAction.call(
      { error } as unknown as Command,
      targetDirPath,
      { bundler: 'vite', preset: 'docs' },
    )

    await vi.waitFor(() => {
      expect(spawnMock).toHaveBeenCalledTimes(1)
      expect(childProcess.listenerCount('close')).toBe(1)
    })

    expect(spawnMock).toHaveBeenCalledWith(
      ...getSpawnExpectation(),
      expect.objectContaining({
        cwd: targetDirPath,
        stdio: 'inherit',
        shell: process.platform === 'win32',
      }),
    )
    expect(error).not.toHaveBeenCalled()

    childProcess.emit('close', null, 'SIGINT')

    await expect(promise).resolves.toBeUndefined()
  })
})

describe(startDevServer, () => {
  const targetDirPath = path.join(tmpdir(), 'create-vuepress-preview')

  afterEach(() => {
    vi.clearAllMocks()
    spawnMock.mockReset()
  })

  const spawnDevServer = async (): Promise<{
    childProcess: EventEmitter
    promise: Promise<void>
  }> => {
    const childProcess = createChildProcess()

    spawnMock.mockReturnValue(childProcess)

    const promise = startDevServer('pnpm', targetDirPath)

    await vi.waitFor(() => {
      expect(childProcess.listenerCount('close')).toBe(1)
    })

    return { childProcess, promise }
  }

  it('should spawn the dev server with inherited stdio', async () => {
    const { childProcess, promise } = await spawnDevServer()

    expect(spawnMock).toHaveBeenCalledTimes(1)
    expect(spawnMock).toHaveBeenCalledWith(
      ...getSpawnExpectation(),
      expect.objectContaining({
        cwd: targetDirPath,
        stdio: 'inherit',
        shell: process.platform === 'win32',
      }),
    )

    childProcess.emit('close', 0, null)

    await expect(promise).resolves.toBeUndefined()
  })

  it.each<[string, number | null, NodeJS.Signals | null]>([
    ['exit code 0', 0, null],
    ['exit code 130', 130, null],
    ['SIGINT', null, 'SIGINT'],
    ['SIGTERM', null, 'SIGTERM'],
  ])(
    'should resolve when the dev server stops with %s',
    async (_name, code, signal) => {
      const { childProcess, promise } = await spawnDevServer()

      childProcess.emit('close', code, signal)

      await expect(promise).resolves.toBeUndefined()
    },
  )

  it.each<[string, number | null, NodeJS.Signals | null, RegExp]>([
    ['a non-zero exit code', 1, null, /exit code 1/u],
    ['an unexpected signal', null, 'SIGKILL', /exit code unknown/u],
  ])(
    'should reject when the dev server stops with %s',
    async (_name, code, signal, message) => {
      const { childProcess, promise } = await spawnDevServer()

      childProcess.emit('close', code, signal)

      await expect(promise).rejects.toThrow(message)
    },
  )

  it('should reject when the dev server fails to spawn', async () => {
    const { childProcess, promise } = await spawnDevServer()
    const spawnError = new Error('spawn pnpm ENOENT')

    childProcess.emit('error', spawnError)

    await expect(promise).rejects.toBe(spawnError)
  })
})
