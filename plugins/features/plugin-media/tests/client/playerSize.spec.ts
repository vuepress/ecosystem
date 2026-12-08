import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'

import { AudioPlayer } from '../../src/client/components/AudioPlayer.js'
import { SpotifyPlayer } from '../../src/client/components/SpotifyPlayer.js'

/**
 * Render a player during SSR
 *
 * Video.js is loaded on mount only, so the player renders its container without
 * a DOM.
 *
 * @param component - Player component / 播放器组件
 * @param props - Player props / 播放器属性
 * @returns The rendered style attribute / 渲染出的 style 属性
 */
const renderStyle = async (
  component: Component,
  props: Record<string, unknown>,
): Promise<string> => {
  const html = await renderVuePress({
    rootComponent: defineComponent({
      name: 'PlayerFixture',
      setup: () => (): ReturnType<typeof h> => h(component, props),
    }),
  })

  return /style="(?<style>[^"]*)"/u.exec(html)?.groups?.style ?? ''
}

describe.each([
  ['AudioPlayer', AudioPlayer],
  ['SpotifyPlayer', SpotifyPlayer],
])('%s size', (_name, component) => {
  it('should use a numeric string height as pixels', async () => {
    const style = await renderStyle(component, { src: '/a.mp3', height: '152' })

    expect(style).toContain('height:152px')
  })

  it('should use a numeric height as pixels', async () => {
    const style = await renderStyle(component, { src: '/a.mp3', height: 360 })

    expect(style).toContain('height:360px')
  })

  it('should keep a CSS height unchanged', async () => {
    const style = await renderStyle(component, {
      src: '/a.mp3',
      height: '50vh',
    })

    expect(style).toContain('height:50vh')
  })

  it('should use a numeric string width as pixels', async () => {
    const style = await renderStyle(component, { src: '/a.mp3', width: '640' })

    expect(style).toContain('width:640px')
  })

  it('should keep a CSS width unchanged', async () => {
    const style = await renderStyle(component, {
      src: '/a.mp3',
      width: 'calc(100% - 2rem)',
    })

    expect(style).toContain('width:calc(100% - 2rem)')
  })
})
