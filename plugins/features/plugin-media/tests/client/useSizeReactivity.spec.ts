// @vitest-environment happy-dom
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'

import type { SizeOptions } from '../../src/client/composables/useSize.js'
import { useSize } from '../../src/client/composables/useSize.js'

interface SizeFixture {
  el: HTMLElement
  options: SizeOptions
  resize: () => void
  setClientWidth: (value: number) => void
}

/**
 * Mount a fixture that applies the size returned by `useSize()`
 *
 * The fixture has to be the root component, because `useSize()` only works
 * inside a component setup. `options` is reactive so that a test can change it,
 * and `clientWidth` is configurable because the DOM has no layout.
 *
 * 挂载一个应用 `useSize()` 返回尺寸的 fixture
 *
 * Fixture 必须是根组件，因为 `useSize()` 只能在组件 setup 中使用。 `options` 是响应式的，便于测试修改；
 * `clientWidth` 可配置，因为 DOM 没有布局。
 *
 * @param initial - Initial size options / 初始尺寸选项
 * @returns The fixture / fixture
 */
const mountSize = async (initial: SizeOptions): Promise<SizeFixture> => {
  const options = reactive<SizeOptions>({ ...initial })
  let clientWidth = 0
  let resize = (): void => {}

  const wrapper = await mountVuePress({
    rootComponent: defineComponent({
      name: 'SizeFixture',
      setup: () => {
        const size = useSize(options)

        resize = (): void => size.resize()

        // The raw values are also exposed as data attributes, because the DOM
        // normalizes some values (such as `1e3px`) when they are assigned to
        // the style
        return (): ReturnType<typeof h> =>
          h('div', {
            'ref': size.el,
            'data-height': size.height.value,
            'data-width': size.width.value,
            'style': {
              width: size.width.value,
              height: size.height.value,
            },
          })
      },
    }),
  })

  const el = wrapper.element as HTMLElement

  Object.defineProperty(el, 'clientWidth', {
    configurable: true,
    get: () => clientWidth,
  })

  return {
    el,
    options,
    resize: (): void => {
      resize()
    },
    setClientWidth: (value: number): void => {
      clientWidth = value
    },
  }
}

/**
 * Mount a fixture without a height, then measure the element with a width
 *
 * @param ratio - Component ratio / 组件长宽比
 * @param clientWidth - Width of the element / 元素宽度
 * @returns The fixture / fixture
 */
const mountRatio = async (
  ratio: SizeOptions['ratio'],
  clientWidth = 640,
): Promise<SizeFixture> => {
  const fixture = await mountSize({ width: '100%', height: undefined, ratio })

  // The element has no layout before this point, so the element has to be
  // measured again with a width
  fixture.setClientWidth(clientWidth)
  fixture.resize()

  return fixture
}

describe('useSize reactivity', () => {
  it('should update the height when the ratio changes', async () => {
    const fixture = await mountRatio('16:9')

    fixture.options.ratio = 2
    await nextTick()

    expect(fixture.el.dataset.height).toBe('320px')
  })

  it('should update the height when the height changes', async () => {
    const fixture = await mountRatio('16:9')

    fixture.options.height = 200
    await nextTick()

    expect(fixture.el.dataset.height).toBe('200px')

    fixture.options.height = '50%'
    await nextTick()

    expect(fixture.el.dataset.height).toBe('50%')
  })

  it('should update the height when the width changes', async () => {
    const fixture = await mountRatio(2, 640)

    expect(fixture.el.dataset.height).toBe('320px')

    fixture.setClientWidth(320)
    fixture.options.width = 320
    await nextTick()

    expect(fixture.el.dataset.height).toBe('160px')
  })
})
