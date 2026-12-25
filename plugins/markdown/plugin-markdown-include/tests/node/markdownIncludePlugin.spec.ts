import path from 'node:path'

import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import type { App, Page, PluginFunction, PluginObject } from 'vuepress/core'
import type { MarkdownEnv } from 'vuepress/markdown'

import { markdownIncludePlugin } from '../../src/node/index.js'

/**
 * Resolve an include path relative to a `nested` folder next to the importer
 *
 * 相对于导入者的 `nested` 文件夹解析导入路径
 *
 * @param filePath - The include path in the markdown / markdown 中的导入路径
 * @param cwd - The directory of the importing file, or `null` / 导入文件所在目录，或
 *   `null`
 * @returns The resolved absolute path / 解析后的绝对路径
 */
const resolveNestedPath = (filePath: string, cwd: string | null): string =>
  path.resolve(cwd ?? '', 'nested', filePath)

/**
 * Create the include plugin without registering it on an app
 *
 * @returns The include plugin object / 导入插件对象
 */
const createPlugin = (): PluginObject =>
  (markdownIncludePlugin({}) as PluginFunction)({
    dir: { source: () => '/source' },
    options: { markdown: {} },
  } as unknown as App)

describe('markdown include plugin', () => {
  it('can be called without options', async () => {
    const app = await createTestApp({
      markdown: { include: { allowOutsideRoot: true } },
      plugins: [markdownIncludePlugin()],
      files: {
        'index.md': '',
        'snippet.md': 'snippet content\n',
      },
    })

    try {
      const html = app.markdown.render('<!-- @include: snippet.md -->', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('snippet content')
    } finally {
      app.cleanup()
    }
  })

  it('includes a file with the comment syntax', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'snippet.md': 'snippet content\n',
      },
    })

    try {
      const html = app.markdown.render('<!-- @include: snippet.md -->', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('snippet content')
    } finally {
      app.cleanup()
    }
  })

  it('includes a file on a page without a file path', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'snippet.md': 'snippet content\n',
      },
    })

    try {
      // Virtual pages have no file, so VuePress passes a `null` relative path
      const env: MarkdownEnv = { filePathRelative: null, frontmatter: {} }
      const html = app.markdown.render(
        `<!-- @include: ${app.dir.source()}/snippet.md -->`,
        env,
      )

      expect(html).toContain('snippet content')
      // such pages are ignored by the git plugin, so no git include is recorded
      expect(env.frontmatter).not.toHaveProperty('gitInclude')
    } finally {
      app.cleanup()
    }
  })

  it('does not resolve the plain syntax by default', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'snippet.md': 'snippet content\n',
      },
    })

    try {
      const html = app.markdown.render('@include: snippet.md', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('@include: snippet.md')
      expect(html).not.toContain('snippet content')
    } finally {
      app.cleanup()
    }
  })

  it('resolves the plain syntax when useComment is disabled', async () => {
    const app = await createTestApp({
      plugins: [
        markdownIncludePlugin({ allowOutsideRoot: true, useComment: false }),
      ],
      files: {
        'index.md': '',
        'snippet.md': 'snippet content\n',
      },
    })

    try {
      const html = app.markdown.render('@include: snippet.md', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('snippet content')
    } finally {
      app.cleanup()
    }
  })

  it('includes only the requested line range', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'snippet.md': 'line1\nline2\nline3\nline4\n',
      },
    })

    try {
      const html = app.markdown.render('<!-- @include: snippet.md{2-3} -->', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('line2')
      expect(html).toContain('line3')
      expect(html).not.toContain('line1')
      expect(html).not.toContain('line4')
    } finally {
      app.cleanup()
    }
  })

  it('includes the lines from the given start to the end of the file', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'snippet.md': 'line1\nline2\nline3\nline4\n',
      },
    })

    try {
      const html = app.markdown.render('<!-- @include: snippet.md{3-} -->', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('line3')
      expect(html).toContain('line4')
      expect(html).not.toContain('line1')
      expect(html).not.toContain('line2')
    } finally {
      app.cleanup()
    }
  })

  it('includes the lines from the start of the file to the given end', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'snippet.md': 'line1\nline2\nline3\nline4\n',
      },
    })

    try {
      const html = app.markdown.render('<!-- @include: snippet.md{-2} -->', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('line1')
      expect(html).toContain('line2')
      expect(html).not.toContain('line3')
      expect(html).not.toContain('line4')
    } finally {
      app.cleanup()
    }
  })

  it('resolves the include path with the resolvePath option', async () => {
    const app = await createTestApp({
      plugins: [
        markdownIncludePlugin({
          allowOutsideRoot: true,
          resolvePath: resolveNestedPath,
        }),
      ],
      files: {
        'index.md': '',
        'nested/snippet.md': 'nested content\n',
      },
    })

    try {
      const html = app.markdown.render('<!-- @include: snippet.md -->', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('nested content')
    } finally {
      app.cleanup()
    }
  })

  it('includes only the content between the region markers', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'snippet.md': [
          'before',
          '// #region my-region',
          'inside 1',
          'inside 2',
          '// #endregion my-region',
          'after',
          '',
        ].join('\n'),
      },
    })

    try {
      const html = app.markdown.render(
        '<!-- @include: snippet.md#my-region -->',
        {
          filePath: `${app.dir.source()}/index.md`,
          filePathRelative: 'index.md',
        },
      )

      expect(html).toContain('inside 1')
      expect(html).toContain('inside 2')
      expect(html).not.toContain('before')
      expect(html).not.toContain('after')
    } finally {
      app.cleanup()
    }
  })

  it('renders a "File not found" placeholder for a missing file', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: { 'index.md': '' },
    })

    try {
      const html = app.markdown.render('<!-- @include: missing.md -->', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('File not found')
    } finally {
      app.cleanup()
    }
  })

  it('does not include the nested file when deep is disabled', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'snippet.md': 'nested content\n',
        'deep.md': 'deep content\n<!-- @include: snippet.md -->\n',
      },
    })

    try {
      const html = app.markdown.render('<!-- @include: deep.md -->', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('deep content')
      // the nested include stays as an html comment
      expect(html).toContain('<!-- @include: snippet.md -->')
      expect(html).not.toContain('nested content')
    } finally {
      app.cleanup()
    }
  })

  it('includes the nested file when deep is enabled', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true, deep: true })],
      files: {
        'index.md': '',
        'snippet.md': 'nested content\n',
        'deep.md': 'deep content\n<!-- @include: snippet.md -->\n',
      },
    })

    try {
      const html = app.markdown.render('<!-- @include: deep.md -->', {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
      })

      expect(html).toContain('deep content')
      expect(html).toContain('nested content')
    } finally {
      app.cleanup()
    }
  })

  it('registers the included files as page dependencies', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '<!-- @include: snippet.md -->\n',
        'snippet.md': 'snippet content\n',
      },
      prepare: true,
    })

    try {
      const deps = app.pages.flatMap((page) => page.deps)

      expect(deps.some((dep) => dep.endsWith('snippet.md'))).toBe(true)
    } finally {
      app.cleanup()
    }
  })

  it('does not register the same dependency twice', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md':
          '<!-- @include: snippet.md -->\n<!-- @include: snippet.md -->\n',
        'snippet.md': 'snippet content\n',
      },
      prepare: true,
    })

    try {
      const deps = app.pages.flatMap((page) => page.deps)

      expect(deps.filter((dep) => dep.endsWith('snippet.md'))).toHaveLength(1)
    } finally {
      app.cleanup()
    }
  })

  it('does not inspect page dependencies when no files are included', async () => {
    const accessed = new Set<PropertyKey>()
    const deps = new Proxy(['index.html'], {
      get: (target, property, receiver): unknown => {
        accessed.add(property)
        return Reflect.get(target, property, receiver) as unknown
      },
    })
    const plugin = createPlugin()
    const page = {
      deps,
      markdownEnv: {},
    } as unknown as Page

    await plugin.extendsPage?.(page, {} as App)

    expect(accessed).not.toContain(Symbol.iterator)
    expect(deps).toHaveLength(1)
    expect(deps[0]).toBe('index.html')
  })

  it('does not slice included files when a render adds none', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
      },
    })

    try {
      const accessed = new Set<PropertyKey>()
      const includedFiles = new Proxy([] as string[], {
        get: (target, property, receiver): unknown => {
          accessed.add(property)
          return Reflect.get(target, property, receiver) as unknown
        },
      })
      const env = {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
        frontmatter: {},
        includedFiles,
      } as MarkdownEnv & { includedFiles: string[] }

      app.markdown.render('plain content', env)

      expect(accessed).not.toContain('slice')
      expect(env.frontmatter).not.toHaveProperty('gitInclude')
    } finally {
      app.cleanup()
    }
  })

  it('does not modify the env when rendering inline content', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'snippet.md': 'snippet content\n',
      },
    })

    try {
      const env: MarkdownEnv = {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
        frontmatter: {},
      }

      app.markdown.render('<!-- @include: snippet.md -->', env)

      const nonceSymbol = Object.getOwnPropertySymbols(env).find(
        (symbol) => symbol.description === 'include:nonce',
      )
      const nonce = env[nonceSymbol!]
      const gitInclude = env.frontmatter?.gitInclude as string[]

      expect(gitInclude).toHaveLength(1)

      app.markdown.renderInline('inline', env)

      expect(env[nonceSymbol!]).toBe(nonce)
      expect(env.frontmatter?.gitInclude).toStrictEqual(gitInclude)
    } finally {
      app.cleanup()
    }
  })

  it('does not register an included file twice across renders', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'snippet.md': 'snippet content\n',
      },
    })

    try {
      const env: MarkdownEnv = {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
        frontmatter: {},
      }

      app.markdown.render('<!-- @include: snippet.md -->', env)
      app.markdown.render('<!-- @include: snippet.md -->', env)

      expect(env.frontmatter?.gitInclude).toHaveLength(1)
    } finally {
      app.cleanup()
    }
  })

  it('processes only the files added by a later render', async () => {
    const app = await createTestApp({
      plugins: [markdownIncludePlugin({ allowOutsideRoot: true })],
      files: {
        'index.md': '',
        'first.md': 'first content\n',
        'second.md': 'second content\n',
      },
    })

    try {
      const env: MarkdownEnv = {
        filePath: `${app.dir.source()}/index.md`,
        filePathRelative: 'index.md',
        frontmatter: {},
      }

      app.markdown.render('<!-- @include: first.md -->', env)
      app.markdown.render('<!-- @include: second.md -->', env)

      expect(env.frontmatter?.gitInclude).toStrictEqual([
        'first.md',
        'second.md',
      ])
    } finally {
      app.cleanup()
    }
  })
})
