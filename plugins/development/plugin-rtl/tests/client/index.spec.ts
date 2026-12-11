// @vitest-environment happy-dom

import { getElement } from '@vuepress/plugin-rtl/client'
import { describe, expect, it } from 'vitest'

describe('plugin-rtl > client', () => {
  it('should export getElement from the package client entry', () => {
    document.body.innerHTML = '<div class="vp-target"></div>'

    expect(getElement('.vp-target')).toBe(document.querySelector('.vp-target'))
    expect(getElement('#missing-element')).toBeNull()
  })
})
