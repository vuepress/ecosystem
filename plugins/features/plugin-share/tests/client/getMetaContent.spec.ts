// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'

import { getMetaContent } from '../../src/client/utils/getMetaContent.js'

const setMetaTags = (...tags: [attribute: string, content: string][]): void => {
  document.head.innerHTML = tags
    .map(([attribute, content]) => `<meta ${attribute} content="${content}" />`)
    .join('')
}

describe('get meta content', () => {
  it('should read a meta tag declared with the name attribute', () => {
    setMetaTags(['name="description"', 'Name description'])

    expect(getMetaContent('description')).toBe('Name description')
  })

  it('should read an Open Graph tag declared with the property attribute', () => {
    setMetaTags(['property="og:description"', 'Open Graph description'])

    expect(getMetaContent('og:description')).toBe('Open Graph description')
  })

  it('should prefer the property attribute of an Open Graph tag', () => {
    setMetaTags(
      ['name="og:image"', 'Name image'],
      ['property="og:image"', 'Property image'],
    )

    expect(getMetaContent('og:image')).toBe('Property image')
  })

  it('should prefer the name attribute of a non Open Graph tag', () => {
    setMetaTags(
      ['property="twitter:description"', 'Property description'],
      ['name="twitter:description"', 'Name description'],
    )

    expect(getMetaContent('twitter:description')).toBe('Name description')
  })

  it('should fall back to the other attribute', () => {
    setMetaTags(['name="og:description"', 'Name description'])

    expect(getMetaContent('og:description')).toBe('Name description')
  })

  it('should fall back from the name attribute to the property attribute', () => {
    setMetaTags(['property="description"', 'Property description'])

    expect(getMetaContent('description')).toBe('Property description')
  })

  it('should return null when the meta tag does not exist', () => {
    document.head.innerHTML = ''

    expect(getMetaContent('og:description')).toBeNull()
  })
})
