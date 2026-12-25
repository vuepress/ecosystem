// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the reveal.js stub must be registered before the component import, and the mocks are restored after each test
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { encodeData } from '@vuepress/helper/client'
import { stubTempModule } from '@vuepress/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from 'vitest'
import type { Component, Ref, VNode } from 'vue'
import { defineComponent, h, ref } from 'vue'

import { injectRevealJsConfig } from '../../src/client/helpers/revealJs.js'

type RevealModule = () => unknown[] | Promise<unknown[]>

// The markdown plugin treats `^\r?\n---\r?\n$` as the default slide separator.
const separator = /^\r?\n---\r?\n$/mu

// Mock reveal.js factory used by the component
let loadRevealJs: RevealModule

let RevealJs: Component

let restoreRevealJs: () => void

/**
 * Client config of the plugin
 *
 * 插件的客户端配置
 */
const clientConfig = {
  enhance: ({
    app,
  }: {
    app: Parameters<typeof injectRevealJsConfig>[0]
  }): void => injectRevealJsConfig(app),
}

/**
 * Mount a host component that renders `RevealJs` as page content
 *
 * 挂载一个作为页面内容渲染 `RevealJs` 的宿主组件
 *
 * @param code - Presentation code / 幻灯片代码
 * @returns The mounted wrapper and its slides container / 挂载后的 wrapper 与幻灯片容器
 */
const mountHost = async (
  code: Ref<string>,
): Promise<{ slides: HTMLElement; wrapper: VueWrapper }> => {
  const Host: Component = defineComponent({
    name: 'RevealJsHost',
    setup: () => (): VNode => h(RevealJs, { code: code.value }),
  })

  const wrapper = await mountVuePress({
    clientConfigs: [clientConfig],
    content: Host,
  })

  let mounted = true

  const unmount = (): void => {
    if (!mounted) return

    mounted = false
    wrapper.unmount()
  }

  // a failed assertion must not leave a mounted component behind
  onTestFinished(unmount)

  await flushPromises()

  const slides = wrapper.find('.vp-reveal .slides').element as HTMLElement

  return { slides, wrapper }
}

/**
 * Run the real reveal.js markdown plugin over the slides container
 *
 * 在幻灯片容器上运行真实的 reveal.js markdown 插件
 *
 * @param slides - Slides container / 幻灯片容器
 * @param markdownConfig - Deck markdown config, or `null` to use none / deck 的
 *   markdown 配置，`null` 表示不传配置
 */
const defaultMarkdownConfig: Record<string, string> = {
  separator: '^\r?\\n---\r?\\n$',
  verticalSeparator: '^\r?\\n--\r?\\n$',
}

const processMarkdownSlides = async (
  slides: HTMLElement,
  markdownConfig: Record<string, string> = defaultMarkdownConfig,
): Promise<void> => {
  const { default: markdownPluginFactory } =
    await import('reveal.js/plugin/markdown')
  const markdownPlugin = markdownPluginFactory()

  // The plugin only needs the markdown config and the element containing the
  // markdown sections, so a minimal deck is enough to exercise it here.
  await markdownPlugin.init?.({
    getConfig: () => ({ markdown: markdownConfig }),
    getRevealElement: () => slides,
  } as never)

  await flushPromises()
  await flushPromises()
}

describe('reveal.js markdown template', () => {
  const defaultLoadRevealJs = (): unknown[] => [
    class {
      initialized = false

      async initialize(): Promise<void> {
        await Promise.resolve()

        this.initialized = true
      }

      destroy(): void {
        this.initialized = false
      }
    },
  ]

  beforeAll(async () => {
    loadRevealJs = defaultLoadRevealJs

    restoreRevealJs = stubTempModule('revealjs', {
      useRevealJs: () => loadRevealJs(),
    })

    ;({ RevealJs } = await import('../../src/client/components/RevealJs.js'))
  })

  afterEach(() => {
    loadRevealJs = defaultLoadRevealJs
    vi.restoreAllMocks()
  })

  afterAll(() => {
    restoreRevealJs()
  })

  it('should let the real reveal.js markdown plugin read the inline markup', async () => {
    const code = ref(encodeData('\n---\n\n# X\n'))
    const { slides } = await mountHost(code)

    const section = slides.querySelector('section[data-markdown]')

    expect(section?.textContent).toBe('\n---\n\n# X\n')
    expect(slides.querySelector('textarea, script')).toBeNull()

    await processMarkdownSlides(slides)

    const headings = [...slides.querySelectorAll('section > h1')]

    // The leading separator creates an empty first slide, so the markdown must
    // be read with its leading newline intact.
    expect(headings).toHaveLength(1)
    expect(headings[0]?.textContent).toBe('X')
    expect(slides.querySelectorAll('section')).toHaveLength(2)
  })

  it('should keep the leading separator when rebuilding the slides', async () => {
    const parsedMarkdown: (string | undefined)[] = []

    loadRevealJs = (): unknown[] => [
      class {
        initialized = false

        constructor(private readonly container: HTMLElement) {}

        async initialize(): Promise<void> {
          // reveal.js reads the inline markdown of the section and replaces
          // it during initialization, so the next initialization can only
          // work with a rebuilt section.
          const markdownSection = this.container.querySelector(
            'section[data-markdown]',
          )
          parsedMarkdown.push(markdownSection?.textContent)

          const parsed = document.createElement('section')
          parsed.dataset.markdownParsed = ''
          parsed.textContent = 'parsed slides'
          markdownSection?.replaceWith(parsed)
          this.initialized = true

          await Promise.resolve()
        }

        destroy(): void {
          this.initialized = false
        }
      },
    ]

    const code = ref(encodeData('\n---\n\n# X\n'))
    const { slides } = await mountHost(code)

    expect(parsedMarkdown[0]).toBe('\n---\n\n# X\n')
    expect(parsedMarkdown[0]?.split(separator)).toHaveLength(2)

    code.value = encodeData('\n---\n\n# Y\n')

    await flushPromises()

    expect(parsedMarkdown).toHaveLength(2)
    expect(parsedMarkdown[1]).toBe('\n---\n\n# Y\n')
    expect(parsedMarkdown[1]?.split(separator)).toHaveLength(2)
    expect(slides.querySelectorAll('section')).toHaveLength(1)
  })

  it('should use the separator from the deck markdown config', async () => {
    const code = ref(encodeData('\n====\n\n# Config\n'))
    const { slides } = await mountHost(code)

    await processMarkdownSlides(slides, { separator: '\n====\n' })

    const headings = [...slides.querySelectorAll('section > h1')]

    expect(headings).toHaveLength(1)
    expect(headings[0]?.textContent).toBe('Config')
  })

  it('should let the section data-separator override the deck config', async () => {
    const code = ref(encodeData('\n====\n\n# Override\n'))
    const { slides } = await mountHost(code)
    const section = slides.querySelector<HTMLElement>('section[data-markdown]')

    expect(section).not.toBeNull()

    section!.dataset.separator = '\n====\n'

    await processMarkdownSlides(slides)

    const headings = [...slides.querySelectorAll('section > h1')]

    expect(headings).toHaveLength(1)
    expect(headings[0]?.textContent).toBe('Override')
  })

  it('should fall back to the reveal.js separator when the deck has no config', async () => {
    const code = ref(encodeData('\n---\n\n# Default\n'))
    const { slides } = await mountHost(code)

    await processMarkdownSlides(slides, {})

    expect(slides.querySelectorAll('section')).toHaveLength(2)
  })

  it('should document the dedent applied to an indented first line', async () => {
    const code = ref(encodeData('\n    # Indented\n'))
    const { slides } = await mountHost(code)

    await processMarkdownSlides(slides)

    const headings = [...slides.querySelectorAll('section > h1')]

    expect(headings[0]?.textContent).toBe('Indented')
  })

  it('should document the reveal.js script end placeholder', async () => {
    const code = ref(encodeData('\n# __SCRIPT_END__\n'))
    const { slides } = await mountHost(code)

    await processMarkdownSlides(slides)

    // reveal.js replaces the placeholder with `</script>`, which markdown-it
    // then drops as raw HTML, so the heading end up empty.
    expect(slides.textContent).not.toContain('__SCRIPT_END__')
    expect(slides.querySelector('h1')?.textContent).toBe('')
  })

  it('should normalize every script end tag variant before reveal.js parses it', async () => {
    const variants = [
      '</script>',
      '</SCRIPT>',
      '</ScRiPt>',
      '</script >',
      '</script\t>',
      '</script\n>',
      '</script/>',
    ]

    for (const variant of variants) {
      const code = ref(
        encodeData(
          `\n\`\`\`html\n${variant}<img src=x onerror="window.__xss=1">\n\`\`\`\n`,
        ),
      )

      // Mount sequentially to keep the app instances isolated.
      // oxlint-disable-next-line eslint/no-await-in-loop -- each variant mounts its own app instance
      const { slides } = await mountHost(code)

      // oxlint-disable-next-line eslint/no-await-in-loop -- the reveal.js plugin shares one deck config
      await processMarkdownSlides(slides)

      expect(slides.querySelector('script')).toBeNull()
      expect(slides.querySelector('[onerror]')).toBeNull()

      const text = slides.querySelector('pre code')!.textContent

      expect(text).toContain('</script>')
      expect(text).toContain('<img src=x onerror="window.__xss=1">')
    }

    // A script end tag at the end of the source has no `>` to consume.
    const tailCode = ref(encodeData('\n```html\n</script'))
    const { slides } = await mountHost(tailCode)

    await processMarkdownSlides(slides)

    expect(slides.querySelector('script')).toBeNull()
    expect(slides.querySelector('pre code')!.textContent).toContain('</script>')
  })

  it('should treat a script end tag spanning lines as an end tag', async () => {
    const code = ref(
      encodeData(
        '\n```html\n</script\n<img src=x onerror="window.__xss=1">\n```\n',
      ),
    )
    const { slides } = await mountHost(code)

    await processMarkdownSlides(slides)

    expect(slides.querySelector('script')).toBeNull()
    expect(slides.querySelector('[onerror]')).toBeNull()

    // The tag ends at the next `>`, so everything before it belongs to the
    // end tag and the code block keeps only the restored `</script>`.
    const text = slides.querySelector('pre code')!.textContent

    expect(text).toContain('</script>')
    expect(text).not.toContain('<img')
  })
})
