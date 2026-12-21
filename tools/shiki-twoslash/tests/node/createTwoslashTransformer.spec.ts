import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'

import type { ShikiTwoslashOptions } from '@vuepress/shiki-twoslash'
import type { ShikiTransformer } from 'shiki'
import { describe, expect, it, vi } from 'vitest'

import {
  createTwoslashTransformer,
  resolveTwoslashCompilerOptions,
} from '../../src/node/createTwoslashTransformer.js'

const runPostprocess = (
  transformer: Awaited<ReturnType<typeof createTwoslashTransformer>>,
  meta: Record<string, unknown>,
  html: string,
): string =>
  (
    transformer.postprocess as unknown as (
      this: { meta: Record<string, unknown> },
      html: string,
    ) => string
  ).call({ meta }, html)

interface PreprocessContext {
  options: { lang: string; meta: Record<string, unknown> }
  meta: Record<string, unknown>
}

const runPreprocess = (
  transformer: Awaited<ReturnType<typeof createTwoslashTransformer>>,
  transformers: ShikiTransformer[],
  rawMeta: string,
  lang = 'ts',
): { result: string | void; meta: Record<string, unknown> } => {
  const meta: Record<string, unknown> = { __raw: rawMeta }
  const context: PreprocessContext = { options: { lang, meta }, meta }

  const result = (
    transformer.preprocess as unknown as (
      this: PreprocessContext,
      code: string,
      preprocessOptions: {
        transformers: ShikiTransformer[]
        meta: Record<string, unknown>
      },
    ) => string | void
  ).call(context, 'const a = 1', { transformers, meta })

  return { result, meta }
}

const createStubTwoslasher =
  (): NonNullable<ShikiTwoslashOptions['twoslasher']> => (code: string) => ({
    code,
    nodes: [],
  })

const createTransformer = (
  options: ShikiTwoslashOptions = {},
): ReturnType<typeof createTwoslashTransformer> =>
  createTwoslashTransformer({ twoslasher: createStubTwoslasher(), ...options })

const createCleanupTransformer = (): ShikiTransformer => ({
  name: 'vuepress:cleanup',
  pre(node): void {
    delete node.properties.tabindex
  },
})

const createVPreTransformer = (): ShikiTransformer => ({
  name: 'vuepress:v-pre',
  pre(): void {},
})

describe(createTwoslashTransformer, () => {
  it('returns a transformer named vuepress:twoslash', async () => {
    const transformer = await createTransformer()

    expect(transformer.name).toBe('vuepress:twoslash')
  })

  it('does not mutate the caller options', async () => {
    const options: ShikiTwoslashOptions = {}

    await createTwoslashTransformer(options)

    expect(options).toStrictEqual({})
  })

  it('does not mutate an explicit false trigger', async () => {
    const options: ShikiTwoslashOptions = { explicitTrigger: false }

    await createTwoslashTransformer(options)

    expect(options).toStrictEqual({ explicitTrigger: false })
  })

  it('escapes braces when the block was processed by twoslash', async () => {
    const transformer = await createTransformer()

    expect(
      runPostprocess(transformer, { twoslash: true }, '<pre>{ a: 1 }</pre>'),
    ).toBe('<pre>&#123; a: 1 }</pre>')
  })

  it('removes cleanup and v-pre for blocks processed by twoslash', async () => {
    const transformer = await createTransformer()
    const cleanupTransformer = createCleanupTransformer()
    const vPreTransformer = createVPreTransformer()
    const transformers = [cleanupTransformer, vPreTransformer]

    const { meta } = runPreprocess(transformer, transformers, 'twoslash')

    expect(meta.twoslash).toBeTruthy()
    expect(transformers).not.toContain(cleanupTransformer)
    expect(transformers).not.toContain(vPreTransformer)
  })

  it('keeps cleanup and v-pre for blocks without the trigger', async () => {
    const transformer = await createTransformer()
    const cleanupTransformer = createCleanupTransformer()
    const vPreTransformer = createVPreTransformer()
    const transformers = [cleanupTransformer, vPreTransformer]

    const { meta } = runPreprocess(transformer, transformers, '')

    expect(meta.twoslash).toBeUndefined()
    expect(transformers).toStrictEqual([cleanupTransformer, vPreTransformer])
  })

  it('keeps cleanup and v-pre for unsupported languages', async () => {
    const transformer = await createTransformer()
    const cleanupTransformer = createCleanupTransformer()
    const vPreTransformer = createVPreTransformer()
    const transformers = [cleanupTransformer, vPreTransformer]

    const { meta } = runPreprocess(
      transformer,
      transformers,
      'twoslash',
      'html',
    )

    expect(meta.twoslash).toBeUndefined()
    expect(transformers).toStrictEqual([cleanupTransformer, vPreTransformer])
  })

  it('keeps cleanup and v-pre when the trigger is disabled', async () => {
    const transformer = await createTransformer({ explicitTrigger: false })
    const cleanupTransformer = createCleanupTransformer()
    const vPreTransformer = createVPreTransformer()
    const transformers = [cleanupTransformer, vPreTransformer]

    const { meta } = runPreprocess(
      transformer,
      transformers,
      'twoslash',
      'python',
    )

    expect(meta.twoslash).toBeUndefined()
    expect(transformers).toStrictEqual([cleanupTransformer, vPreTransformer])
  })

  it('leaves braces untouched when the block was not processed by twoslash', async () => {
    const transformer = await createTransformer()

    expect(runPostprocess(transformer, {}, '<pre>{ a: 1 }</pre>')).toBe(
      '<pre>{ a: 1 }</pre>',
    )
  })
})

describe(resolveTwoslashCompilerOptions, () => {
  const createFixture = (tsconfig: Record<string, unknown>): string => {
    const dir = mkdtempSync(path.join(tmpdir(), 'vuepress-shiki-twoslash-'))

    writeFileSync(
      path.join(dir, 'tsconfig.json'),
      JSON.stringify(tsconfig),
      'utf-8',
    )

    return dir
  }

  it('uses the working directory as the default baseUrl', async () => {
    const fixtureDir = createFixture({})
    const cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue(fixtureDir)

    try {
      const compilerOptions = await resolveTwoslashCompilerOptions()

      // oxlint-disable-next-line typescript/no-deprecated
      expect(compilerOptions.baseUrl).toBe(fixtureDir)
    } finally {
      cwdSpy.mockRestore()
      rmSync(fixtureDir, { recursive: true, force: true })
    }
  })

  it('lets user compilerOptions.paths take precedence over tsconfig paths', async () => {
    const fixtureDir = createFixture({
      compilerOptions: {
        baseUrl: '.',
        paths: {
          '@/*': ['src/*'],
          '#shared/*': ['shared/*'],
        },
      },
    })
    const cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue(fixtureDir)

    try {
      const compilerOptions = await resolveTwoslashCompilerOptions({
        paths: { '@/*': ['./custom/*'] },
      })

      expect(compilerOptions.paths).toStrictEqual({
        '@/*': ['./custom/*'],
        '#shared/*': [path.join(fixtureDir, 'shared/*')],
      })
    } finally {
      cwdSpy.mockRestore()
      rmSync(fixtureDir, { recursive: true, force: true })
    }
  })
})
