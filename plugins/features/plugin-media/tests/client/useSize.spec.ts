// @vitest-environment happy-dom
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import { useSize } from '../../src/client/composables/useSize.js'

/**
 * Mount a fixture that applies the size returned by `useSize()`
 *
 * The fixture has to be the root component, because `useSize()` only works
 * inside a component setup.
 *
 * 挂载一个应用 `useSize()` 返回尺寸的 fixture
 *
 * Fixture 必须是根组件，因为 `useSize()` 只能在组件 setup 中使用。
 *
 * @param width - Component width / 组件宽度
 * @param height - Component height / 组件高度
 * @returns The wrapper element / 包装元素
 */
const mountSize = async (
  width: string | number,
  height?: string | number,
): Promise<HTMLElement> => {
  const wrapper = await mountVuePress({
    rootComponent: defineComponent({
      name: 'SizeFixture',
      setup: () => {
        const {
          el,
          width: widthValue,
          height: heightValue,
        } = useSize({
          width,
          height,
          ratio: 16 / 9,
        })

        // The raw values are also exposed as data attributes, because the DOM
        // normalizes some values (such as `1e3px`) when they are assigned to
        // the style
        return (): ReturnType<typeof h> =>
          h('div', {
            'ref': el,
            'data-height': heightValue.value,
            'data-width': widthValue.value,
            'style': { width: widthValue.value, height: heightValue.value },
          })
      },
    }),
  })

  return wrapper.element as HTMLElement
}

describe(useSize, () => {
  it('should keep a CSS size value unchanged', async () => {
    const el = await mountSize('calc(100% - 2rem)', 'fit-content')

    expect(el.style.width).toBe('calc(100% - 2rem)')
    expect(el.style.height).toBe('fit-content')
  })

  it('should keep a size value with a length unit unchanged', async () => {
    const el = await mountSize('50%', '2ch')

    expect(el.style.width).toBe('50%')
    expect(el.style.height).toBe('2ch')
  })

  it('should ignore the whitespace around a numeric string', async () => {
    const el = await mountSize(' 640', ' 360')

    expect(el.style.width).toBe('640px')
    expect(el.style.height).toBe('360px')
  })

  it('should append px to a number in scientific notation', async () => {
    const el = await mountSize('1e3')

    expect(el.dataset.width).toBe('1e3px')
  })

  it('should append px to a numeric value', async () => {
    const el = await mountSize(640, 360)

    expect(el.style.width).toBe('640px')
    expect(el.style.height).toBe('360px')
  })

  it('should append px to a numeric string', async () => {
    const el = await mountSize('640', '360')

    expect(el.style.width).toBe('640px')
    expect(el.style.height).toBe('360px')
  })

  it('should register passive listeners', async () => {
    const spy = vi.spyOn(window, 'addEventListener')

    await mountSize(640, 360)

    const getListenerOptions = (type: string): unknown =>
      spy.mock.calls.find(([event]) => event === type)?.[2]

    expect(getListenerOptions('resize')).toStrictEqual(
      expect.objectContaining({ passive: true }),
    )
    expect(getListenerOptions('orientationchange')).toStrictEqual(
      expect.objectContaining({ passive: true }),
    )

    spy.mockRestore()
  })
})
