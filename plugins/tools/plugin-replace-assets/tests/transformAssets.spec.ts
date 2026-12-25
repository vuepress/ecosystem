import { SourceMap as NodeSourceMap } from 'node:module'

import type { SourceMap } from 'magic-string'
import type { TransformResult } from 'unplugin'
import { describe, expect, it, vi } from 'vitest'

import { normalizeRules } from '../src/node/normalizeRules.js'
import {
  isMatchUrl,
  replacementAssetWithRules,
  transformAssets,
} from '../src/node/transformAssets.js'
import type { ReplacementRule } from '../src/node/types.js'
import { createVitePluginReplaceAssets } from '../src/node/unplugin.js'
import { createAssetPattern } from '../src/node/utils.js'

const { magicStringConstructions } = vi.hoisted(() => ({
  magicStringConstructions: { count: 0 },
}))

vi.mock(import('magic-string'), async (importOriginal) => {
  const actual = await importOriginal()

  class MagicString extends actual.MagicString {
    constructor(...args: ConstructorParameters<typeof actual.MagicString>) {
      super(...args)
      magicStringConstructions.count += 1
    }
  }

  return { ...actual, MagicString }
})

describe('plugin-replace-assets > isMatchUrl', () => {
  it.each([
    {
      name: 'string like regexp with ^ and $',
      find: String.raw`^/images/.*\.(jpe?g|png|gif|svg)(\?.*)?$`,
      expects: [
        ['/images/foo.jpg', true],
        ['/images/foo.png', true],
        ['/images/foo.gif', true],
        ['/images/foo.svg', true],
        ['/images/foo.jpg?a=1', true],
        ['/images/foo.txt', false],
        ['/medias/foo.mp4', false],
      ] as const,
    },
    {
      name: 'string like regexp start with ^',
      find: '^/medias/',
      expects: [
        ['/medias/foo.mp4', true],
        ['/medias/foo.ogg', true],
        ['/medias/foo.ogv', true],
        ['/medias/foo.webm', true],
        ['/images/foo.jpg', false],
      ] as const,
    },
    {
      name: 'string like regexp end with $',
      find: String.raw`\.(jpe?g|png|gif|svg)$`,
      expects: [
        ['/images/foo.jpg', true],
        ['/images/foo.png', true],
        ['/images/foo.gif', true],
        ['/images/foo.svg', true],
        ['/images/foo.txt', false],
        ['/medias/foo.mp4', false],
      ] as const,
    },
    {
      name: 'string start width pathname',
      find: '/images/',
      expects: [
        ['/images/foo.jpg', true],
        ['/images/foo.png', true],
        ['/images/foo.gif', true],
        ['/images/foo', true],
        ['/medias/foo.mp4', false],
      ] as const,
    },
    {
      name: 'string end width extension',
      find: '.jpg',
      expects: [
        ['/images/foo.jpg', true],
        ['/images/foo.png', false],
        ['/images/foo.gif', false],
        ['/images/foo', false],
        ['/medias/foo.mp4', false],
      ] as const,
    },
    {
      name: 'regexp',
      find: /^\/images\/.*\.(?<ext>jpe?g|png|gif|svg)$/u,
      expects: [
        ['/images/foo.jpg', true],
        ['/images/foo.png', true],
        ['/images/foo.gif', true],
        ['/images/foo.svg', true],
        ['/images/foo.txt', false],
        ['/medias/foo.mp4', false],
      ] as const,
    },
  ])('$name', ({ find, expects }) => {
    for (const [url, expected] of expects)
      expect(isMatchUrl(find, url)).toBe(expected)
  })

  it('should match consecutive urls with a global regexp', () => {
    const find = /^\/images\/regex-state-.*\.(?:png|jpg)$/gu

    expect(isMatchUrl(find, '/images/regex-state-a.png')).toBe(true)
    expect(isMatchUrl(find, '/images/regex-state-b.jpg')).toBe(true)
    expect(isMatchUrl(find, '/medias/regex-state-c.mp4')).toBe(false)
    expect(isMatchUrl(find, '/images/regex-state-a.png')).toBe(true)
  })

  it('should match consecutive urls with a sticky regexp', () => {
    const find = /^\/images\/regex-state-/uy

    expect(isMatchUrl(find, '/images/regex-state-a.png')).toBe(true)
    expect(isMatchUrl(find, '/images/regex-state-b.jpg')).toBe(true)
    expect(isMatchUrl(find, '/medias/regex-state-c.mp4')).toBe(false)
    expect(isMatchUrl(find, '/images/regex-state-a.png')).toBe(true)
  })
})

describe('plugin-replace-assets > replacementAssetWithRules', () => {
  const IMAGE_SUPPORTED = [
    'apng',
    'bmp',
    'png',
    'jpg',
    'jpeg',
    'jfif',
    'pjpeg',
    'pjp',
    'gif',
    'svg',
    'ico',
    'webp',
    'avif',
    'cur',
    'jxl',
  ]
  const MEDIA_SUPPORTED = [
    'mp4',
    'webm',
    'ogg',
    'mp3',
    'wav',
    'flac',
    'aac',
    'opus',
    'mov',
    'm4a',
    'vtt',
    'pdf',
  ]
  const replacementFn = vi.fn<(url: string) => string>(
    (url) => `https://example.com/assets${url}`,
  )

  it.each([
    {
      name: 'string replacement',
      rules: normalizeRules('https://example.com/assets/'),
      expects: [
        // images
        ...IMAGE_SUPPORTED.map((ext) => [
          `/images/foo.${ext}`,
          `https://example.com/assets/images/foo.${ext}`,
        ]),
        // media
        ...MEDIA_SUPPORTED.map((ext) => [
          `/medias/foo.${ext}`,
          `https://example.com/assets/medias/foo.${ext}`,
        ]),
        // have query string
        [
          '/images/foo.jpg?a=1',
          'https://example.com/assets/images/foo.jpg?a=1',
        ],
        // cached images
        ['/images/foo.jpg', 'https://example.com/assets/images/foo.jpg'],
        // no supported
        ['/images/foo.txt', undefined],
        ['/medias/foo', undefined],
      ] as const,
    },
    {
      name: 'function replacement',
      rules: normalizeRules(replacementFn),
      expects: [
        // images
        ...IMAGE_SUPPORTED.map((ext) => [
          `/images/bar.${ext}`,
          `https://example.com/assets/images/bar.${ext}`,
        ]),
        // media
        ...MEDIA_SUPPORTED.map((ext) => [
          `/medias/bar.${ext}`,
          `https://example.com/assets/medias/bar.${ext}`,
        ]),
        // have query string
        [
          '/images/bar.jpg?a=1',
          'https://example.com/assets/images/bar.jpg?a=1',
        ],
        // cached images
        ['/images/bar.jpg', 'https://example.com/assets/images/bar.jpg'],
        // no supported
        ['/images/bar.txt', undefined],
        ['/medias/bar', undefined],
      ] as const,
    },
  ])('$name', ({ name, rules, expects }) => {
    for (const [url, expected] of expects)
      expect(replacementAssetWithRules(rules, url)).toBe(expected)

    // oxlint-disable-next-line vitest/no-conditional-in-test
    if (name === 'function replacement') {
      // should not called with cached, and not called with no supported
      // oxlint-disable-next-line vitest/no-conditional-expect
      expect(replacementFn).toHaveBeenCalledTimes(expects.length - 3)
    }
  })

  it('should replace every url matched by a global regexp', () => {
    const rules = [
      {
        find: /\/images\/regex-state-\d\.png$/gu,
        replacement: 'https://example.com/assets',
      },
    ]
    const expects = [
      '/images/regex-state-1.png',
      '/images/regex-state-2.png',
      '/images/regex-state-3.png',
    ]

    for (const url of expects) {
      expect(replacementAssetWithRules(rules, url)).toBe(
        `https://example.com/assets${url}`,
      )
    }
  })
})

describe('plugin-replace-assets > replacementAssetWithRules cache', () => {
  it('should resolve the same url with the rules it is called with', () => {
    const rulesA: ReplacementRule[] = [
      { find: '/images/', replacement: 'https://a.example.com' },
    ]
    const rulesB: ReplacementRule[] = [
      { find: '.jpg', replacement: 'https://b.example.com' },
    ]

    expect(replacementAssetWithRules(rulesA, '/images/cache-a.jpg')).toBe(
      'https://a.example.com/images/cache-a.jpg',
    )
    expect(replacementAssetWithRules(rulesB, '/images/cache-a.jpg')).toBe(
      'https://b.example.com/images/cache-a.jpg',
    )
    // a rule set without a matching rule must not see the result of another one
    expect(replacementAssetWithRules([], '/images/cache-a.jpg')).toBeUndefined()
  })

  it('should resolve the same url with the rules it is called with in reverse order', () => {
    const rulesA: ReplacementRule[] = [
      { find: '/medias/', replacement: 'https://a.example.com' },
    ]
    const rulesB: ReplacementRule[] = [
      { find: '.mp4', replacement: 'https://b.example.com' },
    ]

    expect(replacementAssetWithRules(rulesB, '/medias/cache-b.mp4')).toBe(
      'https://b.example.com/medias/cache-b.mp4',
    )
    expect(replacementAssetWithRules(rulesA, '/medias/cache-b.mp4')).toBe(
      'https://a.example.com/medias/cache-b.mp4',
    )
  })

  it('should reuse the cached result of the same rules', () => {
    const replacement = vi.fn<(url: string) => string>(
      (url) => `https://example.com${url}`,
    )
    const rules: ReplacementRule[] = [{ find: '/images/', replacement }]

    expect(replacementAssetWithRules(rules, '/images/cache-c.jpg')).toBe(
      'https://example.com/images/cache-c.jpg',
    )
    expect(replacementAssetWithRules(rules, '/images/cache-c.jpg')).toBe(
      'https://example.com/images/cache-c.jpg',
    )
    expect(replacement).toHaveBeenCalledTimes(1)
  })
})

describe('plugin-replace-assets > transformAssets', () => {
  const rules = normalizeRules('https://example.com/assets/')
  const pattern = createAssetPattern('/[^/]')

  const transformWithMap = (
    input: string,
    filename?: string,
  ): { code: string; map: SourceMap } => {
    const result = transformAssets(
      input,
      pattern,
      { rules, base: '/' },
      filename,
    )

    if (typeof result === 'string')
      throw new TypeError('expected the source to be transformed')

    return result
  }

  const resetConstructions = (): void => {
    magicStringConstructions.count = 0
  }

  const unwrap = (result: ReturnType<typeof transformAssets>): string =>
    typeof result === 'string' ? result : result.code

  it('should work with like html', () => {
    const source = `\
<img src="/images/foo.jpg" />
<img src="/images/foo.png" />
<img src="/images/foo.gif" />
<img src="/images/foo.svg" />
<img src="/images/foo.txt" />
<img src="/medias/foo.mp4" />

<img src="/images/foo.jpg?a=1" />

<img src="https://not-replace.com/images/foo.jpg" />

<video src="/medias/foo.mp4" />
<audio src="/medias/foo.mp3" />

<embed src="/medias/foo.pdf" />
`

    expect(transformWithMap(source).code).toMatchSnapshot()
  })

  it('should work with like css', () => {
    const source = `\
.foo {
  background-image: url("/images/foo.jpg");
  background-image: url("/images/foo.png");
  background-image: url("/images/foo.gif");
  background-image: url("/images/foo.svg");
  background-image: url("/medias/foo.mp4");

  background-image: url('/images/foo.jpg');
  background-image: url(/images/foo.png);

  background-image: url("/images/foo.jpg?a=1");

  background-image: url("https://not-replace.com/images/foo.jpg");

  background: url('/images/foo.png');

}
`

    expect(transformWithMap(source).code).toMatchSnapshot()
  })

  it('should work with like js', () => {
    const source = `\
  const a = "/images/foo.jpg"
  const b = '/images/foo.jpg'
  const c = '/images/foo.jpg?a=1'
  const d = "https://not-replace.com/images/foo.jpg"

  const json_string = JSON.parse("{\\"a\\":\\"/images/foo.jpg\\"}")
`

    expect(transformWithMap(source).code).toMatchSnapshot()
  })

  it('should work with no match', () => {
    resetConstructions()
    const source = `\
<video src="./medias/foo.mp4" />
<img src="https://not-replace.com/images/foo.jpg" />

const a = "images/foo.jpg"
`

    expect(transformAssets(source, pattern, { rules, base: '/' })).toBe(source)
    expect(magicStringConstructions.count).toBe(0)
  })

  it('should not transform anything when matched assets are not replaced', () => {
    resetConstructions()
    const source = `\
<img src="/images/foo.txt" />
<video src="/medias/foo" />
`

    expect(transformAssets(source, pattern, { rules, base: '/' })).toBe(source)
    expect(magicStringConstructions.count).toBe(0)
  })

  it('should generate a source map pointing to the original positions', () => {
    resetConstructions()
    const source = `\
const a = "/images/foo.jpg"; const tail = 1
const b = "/images/foo.png"
`

    const { code, map } = transformWithMap(source, 'src/index.js')

    expect(code).toBe(`\
const a = "https://example.com/assets/images/foo.jpg"; const tail = 1
const b = "https://example.com/assets/images/foo.png"
`)
    expect(magicStringConstructions.count).toBe(1)

    // bundlers need the source name and content, otherwise the map is useless
    // in webpack and rspack
    expect(map.sources).toStrictEqual(['src/index.js'])
    expect(map.sourcesContent).toStrictEqual([source])

    const sourceMap = new NodeSourceMap({
      file: '',
      version: map.version,
      sources: map.sources,
      sourcesContent: [],
      names: map.names,
      mappings: map.mappings,
      sourceRoot: '',
    })

    // the generated lines still map back to where they are in the original source
    expect(sourceMap.findEntry(0, 0)).toMatchObject({
      originalLine: 0,
      originalColumn: 0,
    })
    expect(sourceMap.findEntry(1, 0)).toMatchObject({
      originalLine: 1,
      originalColumn: 0,
    })
    expect(sourceMap.findEntry(1, 10)).toMatchObject({
      originalLine: 1,
      originalColumn: 10,
    })

    // text after a replacement on the same line keeps its original column
    const [generatedFirstLine] = code.split('\n')
    const [originalFirstLine] = source.split('\n')

    expect(
      sourceMap.findEntry(0, generatedFirstLine.indexOf('tail')),
    ).toMatchObject({
      originalLine: 0,
      originalColumn: originalFirstLine.indexOf('tail'),
    })
  })

  it('should keep matching root-relative assets with root base', () => {
    const source = '<img src="/images/base-root.png" />'

    expect(unwrap(transformAssets(source, pattern, { rules, base: '/' }))).toBe(
      '<img src="https://example.com/assets/images/base-root.png" />',
    )
  })

  it('should preserve the quote delimiters of the matched asset', () => {
    const source = `\
const html = "<img src='/images/quote-single.png'>"
<div style="background: url('/images/quote-paren.png')"></div>
`

    expect(unwrap(transformAssets(source, pattern, { rules, base: '/' })))
      .toBe(`\
const html = "<img src='https://example.com/assets/images/quote-single.png'>"
<div style="background: url('https://example.com/assets/images/quote-paren.png')"></div>
`)
  })

  it('should strip a sub path base before matching', () => {
    const source = `\
<img src="/docs/images/base-sub.png" />
<img src="/images/base-no-sub.png" />
`

    expect(unwrap(transformAssets(source, pattern, { rules, base: '/docs/' })))
      .toBe(`\
<img src="https://example.com/assets/images/base-sub.png" />
<img src="https://example.com/assets/images/base-no-sub.png" />
`)
  })

  it('should treat regexp metacharacters in base as literals', () => {
    const source = `\
<img src="/docs.v1/images/base-dot.png" />
<img src="/docsXv1/images/base-fake-dot.png" />
<img src="/a+b/images/base-plus.png" />
<img src="/aab/images/base-fake-plus.png" />
<img src="/a(b)/images/base-paren.png" />
<img src="/ab/images/base-fake-paren.png" />
`

    expect(
      unwrap(transformAssets(source, pattern, { rules, base: '/docs.v1/' })),
    ).toBe(`\
<img src="https://example.com/assets/images/base-dot.png" />
<img src="/docsXv1/images/base-fake-dot.png" />
<img src="/a+b/images/base-plus.png" />
<img src="/aab/images/base-fake-plus.png" />
<img src="/a(b)/images/base-paren.png" />
<img src="/ab/images/base-fake-paren.png" />
`)

    expect(unwrap(transformAssets(source, pattern, { rules, base: '/a+b/' })))
      .toBe(`\
<img src="/docs.v1/images/base-dot.png" />
<img src="/docsXv1/images/base-fake-dot.png" />
<img src="https://example.com/assets/images/base-plus.png" />
<img src="/aab/images/base-fake-plus.png" />
<img src="/a(b)/images/base-paren.png" />
<img src="/ab/images/base-fake-paren.png" />
`)

    expect(unwrap(transformAssets(source, pattern, { rules, base: '/a(b)/' })))
      .toBe(`\
<img src="/docs.v1/images/base-dot.png" />
<img src="/docsXv1/images/base-fake-dot.png" />
<img src="/a+b/images/base-plus.png" />
<img src="/aab/images/base-fake-plus.png" />
<img src="https://example.com/assets/images/base-paren.png" />
<img src="/ab/images/base-fake-paren.png" />
`)
  })

  it('should not throw when base contains an invalid regexp sequence', () => {
    const source = '<img src="/c++/images/base-cxx.png" />'

    expect(
      unwrap(transformAssets(source, pattern, { rules, base: '/c++/' })),
    ).toBe('<img src="https://example.com/assets/images/base-cxx.png" />')
  })

  it('should reset the lastIndex of a stateful pattern', () => {
    const statefulPattern = createAssetPattern('/[^/]')
    const source = 'const a = "/images/stateful-last-index.jpg"\n'
    statefulPattern.lastIndex = source.length - 1

    expect(
      unwrap(transformAssets(source, statefulPattern, { rules, base: '/' })),
    ).toContain('https://example.com/assets/images/stateful-last-index.jpg')
  })

  it('should not affect root-relative assets with an empty base', () => {
    const source = '<img src="/images/base-empty.png" />'

    expect(unwrap(transformAssets(source, pattern, { rules, base: '' }))).toBe(
      '<img src="https://example.com/assets/images/base-empty.png" />',
    )
  })

  it('should not strip protocol-relative urls with root base', () => {
    const source = '<img src="//cdn.example.com/images/base-protocol.png" />'

    expect(
      unwrap(
        transformAssets(source, createAssetPattern('//'), {
          rules: [
            {
              find: '/cdn.example.com/',
              replacement: 'https://wrong.example.com',
            },
          ],
          base: '/',
        }),
      ),
    ).toBe(source)
  })

  it('should not match across adjacent string literals', () => {
    const source = `const a = "foo '/bar"; const b = '/images/quote-bridge.jpg'\n`

    const result = unwrap(
      transformAssets(source, pattern, { rules, base: '/' }),
    )

    expect(result).toContain(`const a = "foo '/bar"; `)
    expect(result).toContain(
      'https://example.com/assets/images/quote-bridge.jpg',
    )
  })
})

describe('plugin-replace-assets > unplugin', () => {
  const options = {
    rules: normalizeRules('https://example.com/assets/'),
    base: '/',
  }

  const createTransform = (): ((code: string, id: string) => TransformResult) =>
    (
      createVitePluginReplaceAssets()(options) as unknown as {
        transform: { handler: (code: string, id: string) => TransformResult }
      }
    ).transform.handler

  it('should pass the source map through the transform hook', () => {
    const transform = createTransform()
    const source = 'const a = "/images/foo.jpg"\n'

    expect(transform(source, '/project/src/index.js')).toMatchObject({
      code: 'const a = "https://example.com/assets/images/foo.jpg"\n',
      map: {
        sources: ['/project/src/index.js'],
        sourcesContent: [source],
      },
    })
  })

  it('should leave unmatched modules untouched', () => {
    const transform = createTransform()
    const source = 'const a = 1\n'

    expect(transform(source, '/project/src/index.js')).toBe(source)
  })

  it('should exclude modules from node_modules', () => {
    const plugin = createVitePluginReplaceAssets()(options) as unknown as {
      transform: { filter: { id: { exclude: RegExp[] } } }
    }

    expect(
      plugin.transform.filter.id.exclude.some((regexp) =>
        regexp.test('/project/node_modules/vue/dist/vue.esm-bundler.js'),
      ),
    ).toBe(true)
  })
})
