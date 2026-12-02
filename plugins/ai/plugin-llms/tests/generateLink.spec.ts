import { describe, expect, it } from 'vitest'

import {
  generateLink,
  generateResourceLink,
} from '../src/node/utils/generateLink.js'
import { createLLMState } from './helpers.js'

const state = createLLMState({
  base: '/base/',
  domain: 'https://example.com',
  linkExtension: '.md',
})

describe(generateLink, () => {
  it('should replace the page extension with the configured link extension', () => {
    expect(generateLink('/guide/index.html', state)).toBe(
      'https://example.com/base/guide/index.md',
    )
  })

  it('should generate html links when configured', () => {
    expect(
      generateLink('/guide/index.html', { ...state, linkExtension: '.html' }),
    ).toBe('https://example.com/base/guide/index.html')
  })

  it('should not duplicate the base', () => {
    expect(generateLink('/base/guide/index.html', state)).toBe(
      'https://example.com/base/guide/index.md',
    )
  })
})

describe(generateResourceLink, () => {
  it('should keep the extension of a resource', () => {
    expect(generateResourceLink('/zh/llms.txt', state)).toBe(
      'https://example.com/base/zh/llms.txt',
    )
  })

  it('should not duplicate the base', () => {
    expect(generateResourceLink('/base/zh/llms.txt', state)).toBe(
      'https://example.com/base/zh/llms.txt',
    )
  })
})
