import { describe, expect, it } from 'vitest'
import type { HeadConfig } from 'vuepress/core'
import { renderHead } from 'vuepress/utils'

import { appendJSONLD } from '../../src/node/appendHead.js'
import type { WebPageSchema } from '../../src/typings/index.js'

const createJSONLD = (content: WebPageSchema): string => {
  const head: HeadConfig[] = []

  appendJSONLD(head, content)

  const [[, attrs, innerHTML]] = head

  expect(attrs).toStrictEqual({ type: 'application/ld+json' })

  return innerHTML!
}

const createPageSchema = (name: string): WebPageSchema => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name,
})

describe('json-ld head config', () => {
  it('should keep a normal title unchanged', () => {
    expect(createJSONLD(createPageSchema('Hello VuePress'))).toBe(
      '{"@context":"https://schema.org","@type":"WebPage","name":"Hello VuePress"}',
    )
  })

  it('should escape characters that may break the inline script', () => {
    const name = '</script><script>alert(1)</script><!-- & "quoted"'
    const content = createPageSchema(name)
    const json = createJSONLD(content)

    expect(json).not.toContain('</script>')
    expect(json).not.toContain('<!--')
    expect(json).not.toContain('<script>')
    expect(JSON.parse(json)).toStrictEqual(content)
  })

  it('should escape line separators that are invalid in JavaScript', () => {
    const name = 'line\u2028separator\u2029paragraph'
    const content = createPageSchema(name)
    const json = createJSONLD(content)

    expect(json).not.toContain('\u2028')
    expect(json).not.toContain('\u2029')
    expect(JSON.parse(json)).toStrictEqual(content)
  })

  it('should render a single script element', () => {
    const head: HeadConfig[] = []

    appendJSONLD(head, createPageSchema('</script><script>alert(1)</script>'))

    const html = renderHead(head[0])

    expect(html.match(/<\/script>/gu)).toHaveLength(1)
    expect(html).toMatch(/^<script type="application\/ld\+json">.*<\/script>$/u)
  })
})
