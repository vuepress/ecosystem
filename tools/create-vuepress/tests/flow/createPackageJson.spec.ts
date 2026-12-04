import type { execSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import { createPackageJson } from '../../src/flow/createPackageJson.js'
import { en } from '../../src/i18n/en.js'

type ExecSync = typeof execSync

const { execSyncMock, inputMock } = vi.hoisted(() => ({
  execSyncMock: vi.fn<(command: string) => string>(),
  inputMock: vi.fn<(config: { message: string }) => Promise<string>>(),
}))

vi.mock(import('node:child_process'), () => ({
  execSync: execSyncMock as unknown as ExecSync,
}))

vi.mock(import('@inquirer/prompts'), () => ({ input: inputMock }))

const mockAnswers = (): void => {
  inputMock.mockResolvedValueOnce('my-vuepress-site')
  inputMock.mockResolvedValueOnce('A VuePress site')
  inputMock.mockResolvedValueOnce('0.0.1')
  inputMock.mockResolvedValueOnce('MIT')
}

const createTargetDir = (): string =>
  mkdtempSync(path.join(tmpdir(), 'create-vuepress-'))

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
      })

      const packageJson = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as Record<string, unknown>

      expect(packageJson.name).toBe('my-vuepress-site')
      expect(packageJson.version).toBe('0.0.1')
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
      })

      expect(execSyncMock).not.toHaveBeenCalled()
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should pin the package manager with Corepack', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'yarn',
        preset: 'docs',
        targetDir,
      })

      expect(execSyncMock).toHaveBeenCalledWith(
        'corepack use yarn@latest',
        expect.objectContaining({ cwd: targetDir }),
      )
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  // Corepack is no longer bundled with Node.js 25+, so a missing binary must
  // not abort the scaffold.
  it('should keep the scaffold working without Corepack', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()

    try {
      mockAnswers()
      execSyncMock.mockImplementation(() => {
        throw new Error('corepack: not found')
      })

      await expect(
        createPackageJson({
          bundler: 'vite',
          locale: en,
          packageManager: 'yarn',
          preset: 'docs',
          targetDir,
        }),
      ).resolves.toBeUndefined()

      expect(existsSync(path.join(targetDir, 'package.json'))).toBe(true)
    } finally {
      rmSync(targetDir, { force: true, recursive: true })
    }
  })

  it('should pin the detected version when Corepack is not available', async () => {
    vi.clearAllMocks()
    const targetDir = createTargetDir()
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      mockAnswers()
      execSyncMock
        .mockImplementationOnce(() => {
          throw new Error('corepack: not found')
        })
        .mockReturnValueOnce('12.25.1\n')

      await createPackageJson({
        bundler: 'vite',
        locale: en,
        packageManager: 'pnpm',
        preset: 'docs',
        targetDir,
      })

      const packageJson = JSON.parse(
        readFileSync(path.join(targetDir, 'package.json'), 'utf-8'),
      ) as Record<string, unknown>

      expect(packageJson.packageManager).toBe('pnpm@12.25.1')
      expect(warnSpy).toHaveBeenCalledWith(en.hint.corepack('pnpm'))
    } finally {
      warnSpy.mockRestore()
      rmSync(targetDir, { force: true, recursive: true })
    }
  })
})
