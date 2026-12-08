// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import { encodeData } from '@vuepress/helper/client'
import { stubTempModule } from '@vuepress/test-utils'
import { mountVuePress, renderVuePress } from '@vuepress/test-utils/client'
import { parse } from 'parse5'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h } from 'vue'

import { injectRevealJsConfig } from '../../src/client/helpers/revealJs.js'

/**
 * Client config of the plugin
 *
 * It provides the reveal.js options ref that `RevealJs` injects.
 *
 * 插件的客户端配置
 *
 * 它提供 `RevealJs` 注入的 reveal.js 选项 ref。
 */
const clientConfig = {
  enhance: ({
    app,
  }: {
    app: Parameters<typeof injectRevealJsConfig>[0]
  }): void => injectRevealJsConfig(app),
}

/**
 * Slide code that would terminate a `script` template early
 *
 * 会提前终止 `script` 模板的幻灯片代码
 */
const code = '\n# Slide 1\n\n</script><b> & "quoted"'

let restoreRevealJs: () => void

/**
 * Stub the reveal.js bundle, which the component reads from a temp module
 *
 * 打桩 reveal.js 依赖，组件从临时模块读取它
 *
 * @returns A function to restore the real module / 用于还原真实模块的函数
 */
const stubRevealJs = (): (() => void) =>
  stubTempModule('revealjs', {
    useRevealJs: (): unknown[] => [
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
    ],
  })

/**
 * Render the component to HTML with the reveal.js module stubbed
 *
 * 在打桩 reveal.js 模块的情况下把组件渲染为 HTML
 *
 * @param presentationCode - Presentation code / 幻灯片代码
 * @returns The serialized HTML / 序列化后的 HTML
 */
const renderRevealJs = async (presentationCode: string): Promise<string> => {
  const { RevealJs } = await import('../../src/client/components/RevealJs.js')

  return renderVuePress({
    clientConfigs: [clientConfig],
    rootComponent: {
      render: (): VNode => h(RevealJs, { code: encodeData(presentationCode) }),
    },
  })
}

interface HtmlNode {
  attrs?: { name: string; value: string }[]
  childNodes?: HtmlNode[]
  nodeName: string
  tagName?: string
  value?: string
}

/**
 * Read an attribute of a parsed HTML node
 *
 * 读取解析后的 HTML 节点属性
 *
 * @param node - Parsed HTML node / 解析后的 HTML 节点
 * @param name - Attribute name / 属性名
 * @returns The attribute value, if any / 属性值（如果存在）
 */
const getAttribute = (node: HtmlNode, name: string): string | undefined =>
  node.attrs?.find((attribute) => attribute.name === name)?.value

/**
 * Find the first element matching a predicate
 *
 * 查找第一个匹配谓词的元素
 *
 * @param node - Parsed HTML node / 解析后的 HTML 节点
 * @param predicate - Matching predicate / 匹配谓词
 * @param ancestors - Ancestors collected so far / 已收集的祖先节点
 * @returns The matched element and its ancestors, if any / 匹配的元素及其祖先节点
 */
const findElement = (
  node: HtmlNode,
  predicate: (node: HtmlNode) => boolean,
  ancestors: HtmlNode[] = [],
): { ancestors: HtmlNode[]; node: HtmlNode } | undefined => {
  if (predicate(node)) return { ancestors, node }

  for (const child of node.childNodes ?? []) {
    const found = findElement(child, predicate, [...ancestors, node])

    if (found) return found
  }

  return undefined
}

/**
 * Read the text content of a parsed HTML node
 *
 * 读取解析后的 HTML 节点文本内容
 *
 * @param node - Parsed HTML node / 解析后的 HTML 节点
 * @returns The text content / 文本内容
 */
const getTextContent = (node: HtmlNode): string =>
  node.nodeName === '#text'
    ? (node.value ?? '')
    : (node.childNodes ?? []).map((child) => getTextContent(child)).join('')

const findSlides = (html: string): HtmlNode | undefined =>
  findElement(
    parse(html) as HtmlNode,
    (node) =>
      node.tagName === 'div' &&
      (getAttribute(node, 'class') ?? '').split(' ').includes('slides'),
  )?.node

describe('reveal.js markdown template', () => {
  it('should render the slide code into the slides container', async () => {
    restoreRevealJs = stubRevealJs()

    try {
      const { RevealJs } =
        await import('../../src/client/components/RevealJs.js')
      const Host = defineComponent({
        name: 'RevealJsHost',
        setup: () => (): VNode => h(RevealJs, { code: encodeData(code) }),
      })

      const wrapper = await mountVuePress({
        clientConfigs: [clientConfig],
        content: Host,
      })

      await flushPromises()

      const section = wrapper.find('.slides section[data-markdown]')

      expect(section.exists()).toBe(true)
      expect(section.element.parentElement!.className).toBe('slides')
      // Script end tags are normalized to the placeholder reveal.js uses.
      expect(section.element.textContent).toBe(
        code.replace('</script>', '__SCRIPT_END__'),
      )
      expect(wrapper.find('.slides textarea, .slides script').exists()).toBe(
        false,
      )
    } finally {
      restoreRevealJs()
    }
  })

  it('should render an empty slides container on the server', async () => {
    restoreRevealJs = stubRevealJs()

    try {
      const html = await renderRevealJs(code)
      const slides = findSlides(html)

      expect(slides).toBeDefined()
      // The markdown source never reaches the serialized HTML: the client
      // builds the section with DOM APIs before reveal.js initializes.
      expect(getTextContent(slides!)).toBe('')
      expect(html).not.toContain('# Slide 1')
      expect(html).not.toContain('data-markdown')
      expect(html).not.toContain('__SCRIPT_END__')
    } finally {
      restoreRevealJs()
    }
  })
})
