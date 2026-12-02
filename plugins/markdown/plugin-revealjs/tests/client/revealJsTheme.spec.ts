// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import { stubTempModule } from '@vuepress/test-utils'
import { mountVuePress, renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, ref } from 'vue'

import { injectRevealJsConfig } from '../../src/client/helpers/revealJs.js'
import type { RevealJsTheme } from '../../src/shared/index.js'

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

describe('reveal.js theme', () => {
  it('should render the theme with the container before hydration', async () => {
    const restore = stubRevealJs()

    try {
      const { RevealJs } =
        await import('../../src/client/components/RevealJs.js')

      const html = await renderVuePress({
        clientConfigs: [clientConfig],
        rootComponent: {
          render: (): VNode => h(RevealJs, { code: 'eJx', theme: 'beige' }),
        },
      })

      expect(html).toMatch(
        /<div class="reveal reveal-viewport"[^>]*data-theme="beige"/u,
      )
    } finally {
      restore()
    }
  })

  it('should update the theme attribute when the theme changes', async () => {
    const restore = stubRevealJs()

    try {
      const { RevealJs } =
        await import('../../src/client/components/RevealJs.js')
      const theme = ref<RevealJsTheme>('beige')

      const Host = defineComponent({
        setup: () => (): VNode =>
          h(RevealJs, { code: 'eJx', theme: theme.value }),
      })

      const wrapper = await mountVuePress({
        clientConfigs: [clientConfig],
        rootComponent: Host,
      })

      await flushPromises()

      expect(wrapper.find('.reveal').attributes('data-theme')).toBe('beige')

      theme.value = 'black'

      await flushPromises()

      expect(wrapper.find('.reveal').attributes('data-theme')).toBe('black')
    } finally {
      restore()
    }
  })
})
