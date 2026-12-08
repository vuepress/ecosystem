// @vitest-environment happy-dom
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import { useSize } from '../../src/client/composables/useSize.js'

/**
 * Measure the height derived from a ratio
 *
 * The DOM has no layout, so the element is given a width and measured again.
 *
 * 测量由长宽比得到的高度
 *
 * DOM 没有布局，因此为元素指定宽度后重新测量。
 *
 * @param ratio - Component ratio / 组件长宽比
 * @param clientWidth - Width of the element / 元素宽度
 * @returns The computed height / 计算出的高度
 */
const measure = async (
  ratio: string | number,
  clientWidth = 640,
): Promise<string> => {
  let resize = (): void => {}

  const wrapper = await mountVuePress({
    rootComponent: defineComponent({
      name: 'RatioFixture',
      setup: () => {
        const size = useSize({ width: '100%', height: undefined, ratio })

        resize = (): void => size.resize()

        return (): ReturnType<typeof h> =>
          h('div', { 'ref': size.el, 'data-height': size.height.value })
      },
    }),
  })

  const el = wrapper.element as HTMLElement

  let width = 0

  Object.defineProperty(el, 'clientWidth', {
    configurable: true,
    get: () => width,
  })

  width = clientWidth
  resize()
  await nextTick()

  return el.dataset.height ?? ''
}

describe('useSize ratio', () => {
  it('should parse a colon separated ratio', async () => {
    await expect(measure('4:3')).resolves.toBe('480px')
  })

  it('should parse a slash separated ratio', async () => {
    await expect(measure('4/3')).resolves.toBe('480px')
  })

  it('should ignore the whitespace around a separated ratio', async () => {
    await expect(measure(' 4 : 3 ')).resolves.toBe('480px')
  })

  it('should treat a numeric ratio string as a number', async () => {
    await expect(measure('1.5', 300)).resolves.toBe('200px')
  })

  it('should ignore the whitespace around a numeric ratio string', async () => {
    await expect(measure(' 1.5 ', 300)).resolves.toBe('200px')
  })

  it('should fall back to the default ratio when the height is zero', async () => {
    await expect(measure('16:0')).resolves.toBe('360px')
  })

  it('should fall back to the default ratio when it is not positive', async () => {
    await expect(measure('0')).resolves.toBe('360px')
  })

  it('should fall back to the default ratio when it is not a ratio', async () => {
    await expect(measure('wide')).resolves.toBe('360px')
  })

  it('should fall back to the default ratio when it is negative', async () => {
    await expect(measure(-2)).resolves.toBe('360px')
  })
})
