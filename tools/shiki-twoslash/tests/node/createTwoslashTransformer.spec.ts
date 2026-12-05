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

const runPreprocess = (
  transformer: Awaited<ReturnType<typeof createTwoslashTransformer>>,
  transformers: ShikiTransformer[],
  rawMeta: string,
): string | void =>
  (
    transformer.preprocess as unknown as (
      this: { options: { lang: string; meta: Record<string, unknown> } },
      code: string,
      preprocessOptions: {
        transformers: ShikiTransformer[]
        meta: Record<string, unknown>
      },
    ) => string | void
  ).call(
    // Use a language that is not supported by twoslash, so that the twoslash
    // preprocess step is skipped and only the transformer list is touched.
    { options: { lang: 'python', meta: { __raw: rawMeta } } },
    'print("hello")',
    { transformers, meta: { __raw: rawMeta } },
  )

describe(createTwoslashTransformer, () => {
  it('returns a transformer named vuepress:twoslash', async () => {
    const transformer = await createTwoslashTransformer()

    expect(transformer.name).toBe('vuepress:twoslash')
  })

  it('enables the explicit trigger by default', async () => {
    const options: ShikiTwoslashOptions = {}

    await createTwoslashTransformer(options)

    expect(options.explicitTrigger).toBe(true)
  })

  it('keeps an explicit false trigger', async () => {
    const options: ShikiTwoslashOptions = { explicitTrigger: false }

    await createTwoslashTransformer(options)

    expect(options.explicitTrigger).toBe(false)
  })

  it('escapes braces when the block was processed by twoslash', async () => {
    const transformer = await createTwoslashTransformer()

    expect(
      runPostprocess(transformer, { twoslash: true }, '<pre>{ a: 1 }</pre>'),
    ).toBe('<pre>&#123; a: 1 }</pre>')
  })

  it('drops the cleanup transformer only for triggered blocks', async () => {
    const transformer = await createTwoslashTransformer()
    const cleanupTransformer: ShikiTransformer = {
      name: 'vuepress:cleanup',
      pre(node) {
        delete node.properties.tabindex
      },
    }

    const triggered = [cleanupTransformer]
    runPreprocess(transformer, triggered, 'twoslash')

    expect(triggered).not.toContain(cleanupTransformer)

    const untriggered = [cleanupTransformer]
    runPreprocess(transformer, untriggered, '')

    expect(untriggered).toContain(cleanupTransformer)
  })

  it('drops the v-pre transformer only for triggered blocks', async () => {
    const transformer = await createTwoslashTransformer()
    const vPreTransformer: ShikiTransformer = {
      name: 'vuepress:v-pre',
      pre() {},
    }

    const triggered = [vPreTransformer]
    runPreprocess(transformer, triggered, 'twoslash')

    expect(triggered).not.toContain(vPreTransformer)

    const untriggered = [vPreTransformer]
    runPreprocess(transformer, untriggered, '')

    expect(untriggered).toContain(vPreTransformer)
  })

  it('leaves braces untouched when the block was not processed by twoslash', async () => {
    const transformer = await createTwoslashTransformer()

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
