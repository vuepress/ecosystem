import { tmpdir } from 'node:os'
import path from 'node:path'

import markdownIt from 'markdown-it'
import type { MarkdownIt } from 'markdown-it'
import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress'

import { handleMustache } from '../src/node/markdown/highlighter/handleMustache.js'
import {
  createMarkdownFilePathGetter,
  createShikiHighlighter,
  getHighLightFunction,
  preWrapperPlugin,
} from '../src/node/markdown/index.js'

const { highlighter, loadLang, extraTransformers } =
  await createShikiHighlighter({} as App)

// The v-pre transformer is only included by the plugin when `v-pre` is ready
// to be applied to code blocks.
const extraTransformersWithoutVPre = extraTransformers?.filter(
  ({ name }) => name !== 'vuepress:v-pre',
)

const createMarkdown = (enableVPre: boolean): MarkdownIt => {
  const md = markdownIt()

  md.options.highlight = getHighLightFunction(
    highlighter,
    {},
    enableVPre ? extraTransformers : extraTransformersWithoutVPre,
    loadLang,
    createMarkdownFilePathGetter(md),
  )

  md.use(preWrapperPlugin, { preWrapper: false })

  return md
}

const codeFence = '```'

describe('@vuepress/plugin-shiki > mustache handling', () => {
  describe('mustache escaping', () => {
    it('should escape the restored mustache', () => {
      const result = handleMustache(`{{ "<b>&'" }}`, (str) => str)

      expect(result).toBe('{{ &quot;&lt;b&gt;&amp;&#39;&quot; }}')
    })
  })

  describe('code block with v-pre (default)', () => {
    it('should not restore mustache markup as raw HTML', () => {
      const md = createMarkdown(true)
      const result = md.render(
        `${codeFence}ts\nconst tpl = {{ "<img src=x onerror=alert(1)>" }}\n${codeFence}\n`,
      )

      expect(result).toContain('v-pre')
      expect(result).not.toContain('<img')
      expect(result).toContain('&#x3C;img src=x onerror=alert(1)>')
    })

    it('should keep highlighting the code around a mustache', () => {
      const md = createMarkdown(true)
      const result = md.render(
        `${codeFence}ts\nconst tpl = {{ 1 + 2 + 3 }}\n${codeFence}\n`,
      )

      // Shiki tokenizes the mustache into separate spans, so it must not be
      // present as a single restored string.
      expect(result).not.toContain('{{ 1 + 2 + 3 }}')
      expect(result).toContain(' {{</span>')
      expect(result).toContain(' }}</span>')
    })

    it('should keep highlighting template languages', () => {
      const md = createMarkdown(true)
      const result = md.render(
        `${codeFence}handlebars\n{{#if user}}Hi {{name}}{{/if}}\n${codeFence}\n`,
      )

      expect(result).not.toContain('{{#if user}}')
      expect(result).toContain('{{#if</span>')
      expect(result).toContain('}}{{/if}}</span>')
    })

    it('should keep `v-pre` when the block is marked with `:v-pre`', () => {
      const md = createMarkdown(true)
      const result = md.render(
        `${codeFence}ts :v-pre\nconst tpl = {{ foo }}\n${codeFence}\n`,
      )

      expect(result).toContain('v-pre')
    })
  })

  describe('code block without v-pre', () => {
    it('should escape mustache for the `:no-v-pre` marker', () => {
      const md = createMarkdown(true)
      const result = md.render(
        `${codeFence}ts :no-v-pre\nconst tpl = {{ "<b>&</b>" }}\n${codeFence}\n`,
      )

      expect(result).not.toContain('v-pre')
      expect(result).not.toContain('<b>')
      expect(result).toContain('{{ &quot;&lt;b&gt;&amp;&lt;/b&gt;&quot; }}')
    })

    it('should support the `:no-v-pre` marker attached to the language', () => {
      const md = createMarkdown(true)
      const result = md.render(
        `${codeFence}ts:no-v-pre\nconst tpl = {{ "<b>" }}\n${codeFence}\n`,
      )

      expect(result).not.toContain('v-pre')
      expect(result).not.toContain('<b>')
      expect(result).toContain('{{ &quot;&lt;b&gt;&quot; }}')
    })

    it('should escape mustache when v-pre is disabled', () => {
      const md = createMarkdown(false)
      const result = md.render(
        `${codeFence}ts\nconst tpl = {{ "<b>&</b>" }}\n${codeFence}\n`,
      )

      expect(result).not.toContain('v-pre')
      expect(result).not.toContain('<b>')
      expect(result).toContain('{{ &quot;&lt;b&gt;&amp;&lt;/b&gt;&quot; }}')
    })
  })

  describe('code block with twoslash', () => {
    const createTwoslashMarkdown = async (highlightOptions?: {
      twoslash: true | { explicitTrigger?: boolean }
    }): Promise<MarkdownIt> => {
      const options = highlightOptions ?? { twoslash: true }
      const {
        highlighter: twoslashHighlighter,
        loadLang: twoslashLoadLang,
        extraTransformers: twoslashTransformers,
      } = await createShikiHighlighter(
        {
          dir: {
            cache: (name: string): string =>
              path.join(tmpdir(), 'vuepress-plugin-shiki-test', name),
          },
        } as unknown as App,
        options,
        true,
      )
      const md = markdownIt()

      md.options.highlight = getHighLightFunction(
        twoslashHighlighter,
        options,
        twoslashTransformers,
        twoslashLoadLang,
        createMarkdownFilePathGetter(md),
      )

      md.use(preWrapperPlugin, { preWrapper: false })

      return md
    }

    it('should keep mustache in a single escaped text node', async () => {
      const md = await createTwoslashMarkdown()
      const result = md.render(
        `${codeFence}ts twoslash\n// {{ "<b>" }}\nconst a = 1\n${codeFence}\n`,
      )

      expect(result).not.toMatch(/<pre[^>]*\sv-pre/u)
      expect(result).not.toContain('<b>')
      expect(result).toContain('// {{ &quot;&lt;b&gt;&quot; }}')
    })

    it('keeps v-pre for a language that twoslash does not support', async () => {
      const md = await createTwoslashMarkdown()
      const result = md.render(
        `${codeFence}python twoslash\n# {{ "<b>" }}\nprint("hello")\n${codeFence}\n`,
      )

      expect(result).toMatch(/<pre[^>]*\sv-pre/u)
    })

    it('keeps v-pre for a block with a disabling trigger', async () => {
      const md = await createTwoslashMarkdown()
      const result = md.render(
        `${codeFence}ts no-twoslash\nconst a = 1\n${codeFence}\n`,
      )

      expect(result).toMatch(/<pre[^>]*\sv-pre/u)
    })

    it('keeps v-pre without a trigger when the language is unsupported', async () => {
      const md = await createTwoslashMarkdown({
        twoslash: { explicitTrigger: false },
      })
      const result = md.render(
        `${codeFence}python\nprint("hello")\n${codeFence}\n`,
      )

      expect(result).toMatch(/<pre[^>]*\sv-pre/u)
    })

    it('removes v-pre without a trigger for a supported language', async () => {
      const md = await createTwoslashMarkdown({
        twoslash: { explicitTrigger: false },
      })
      const result = md.render(`${codeFence}ts\nconst a = 1\n${codeFence}\n`)

      expect(result).not.toMatch(/<pre[^>]*\sv-pre/u)
    })
  })
})
