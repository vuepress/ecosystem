import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import type { SizeOptions } from '../../src/client/composables/useSize.js'
import { useSize } from '../../src/client/composables/useSize.js'

/**
 * Render the size returned by `useSize()` during SSR
 *
 * @param options - Size options / 尺寸选项
 * @returns The rendered style attribute / 渲染出的 style 属性
 */
const renderStyle = async (options: SizeOptions): Promise<string> => {
  const html = await renderVuePress({
    rootComponent: defineComponent({
      name: 'SizeFixture',
      setup: () => {
        const { width, height } = useSize(options)

        return (): ReturnType<typeof h> =>
          h('div', { style: { width: width.value, height: height.value } })
      },
    }),
  })

  return /style="(?<style>[^"]*)"/u.exec(html)?.groups?.style ?? ''
}

describe('useSize SSR', () => {
  it('should render a static numeric height', async () => {
    const style = await renderStyle({ width: 640, height: 360, ratio: 16 / 9 })

    expect(style).toContain('height:360px')
  })

  it('should render a static numeric string height', async () => {
    const style = await renderStyle({
      width: '100%',
      height: '152',
      ratio: undefined,
    })

    expect(style).toContain('height:152px')
  })

  it('should render a static CSS height', async () => {
    const style = await renderStyle({
      width: '100%',
      height: '50vh',
      ratio: undefined,
    })

    expect(style).toContain('height:50vh')
  })

  it('should render auto when no height is given', async () => {
    const style = await renderStyle({
      width: '100%',
      height: undefined,
      ratio: 16 / 9,
    })

    expect(style).toContain('height:auto')
  })
})
