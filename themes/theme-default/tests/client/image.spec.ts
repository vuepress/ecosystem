// @vitest-environment happy-dom

import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h } from 'vue'

import VPImage from '../../src/client/components/VPImage.vue'
import type { ThemeableImage } from '../../src/shared/index.js'

/**
 * Create a component that renders a single `VPImage` with the given image and
 * attributes, so that the component can be mounted as the root component
 *
 * 创建一个只渲染单个 `VPImage` 的组件，以便将其作为根组件挂载
 *
 * @param image - Image passed to the component / 传给组件的图片
 * @param attrs - Attributes passed to the component / 传给组件的属性
 * @returns The probe component / 探针组件
 */
const createProbe = (
  image: ThemeableImage,
  attrs: Record<string, unknown> = {},
): Component =>
  defineComponent({
    name: 'VPImageProbe',
    setup: (): (() => VNode) => () => h(VPImage, { image, ...attrs }),
  })

const mountImage = async (
  image: ThemeableImage,
  attrs: Record<string, unknown> = {},
): Promise<Awaited<ReturnType<typeof mountVuePress>>> =>
  mountVuePress({ rootComponent: createProbe(image, attrs) })

describe('vp-image', () => {
  it('should pass the extra attributes of a themed image to both images', async () => {
    const wrapper = await mountImage({
      light: '/light.png',
      dark: '/dark.png',
      width: '100',
    })

    const images = wrapper.findAll('img')

    expect(images).toHaveLength(2)
    expect(images.map((image) => image.attributes('src'))).toStrictEqual([
      '/dark.png',
      '/light.png',
    ])
    expect(images.map((image) => image.attributes('width'))).toStrictEqual([
      '100',
      '100',
    ])
  })

  it('should keep the extra attributes of a plain image on the image element', async () => {
    const wrapper = await mountImage({
      src: '/logo.png',
      alt: 'Logo',
      width: '100',
    })

    const image = wrapper.find('img')

    expect(image.attributes('src')).toBe('/logo.png')
    expect(image.attributes('alt')).toBe('Logo')
    expect(image.attributes('width')).toBe('100')
  })

  it('should not leak the wrap option to a plain image', async () => {
    const wrapper = await mountImage({
      src: '/logo.png',
      alt: 'Logo',
      wrap: true,
    })

    const image = wrapper.find('img')

    expect(image.attributes('alt')).toBe('Logo')
    expect(image.attributes('wrap')).toBeUndefined()
  })

  it('should not leak the wrap option to a themed image', async () => {
    const wrapper = await mountImage({
      light: '/light.png',
      dark: '/dark.png',
      wrap: true,
    })

    const images = wrapper.findAll('img')

    expect(images).toHaveLength(2)
    expect(images.map((image) => image.attributes('wrap'))).toStrictEqual([
      undefined,
      undefined,
    ])
  })
})
