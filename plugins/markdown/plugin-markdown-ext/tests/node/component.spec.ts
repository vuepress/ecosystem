import markdownIt from 'markdown-it'
import { describe, expect, it, vi } from 'vitest'

import { component } from '../../src/node/markdown-it-plugins/component.js'
import { stringifyProp } from '../../src/node/markdown-it-plugins/utils.js'
import { logger } from '../../src/node/utils.js'

describe(component, () => {
  const md = markdownIt({ linkify: true }).use(component)

  it('should resolve component fence', () => {
    const result1 = md.render(
      `
\`\`\`component VPCard
title: A card
desc: A card desc
logo: https://example.com/logo.png
link: https://example.com
color: "#000"
\`\`\`
`,
      {},
    )

    const result2 = md.render(
      `
\`\`\`component VPCard
{
  "title": "A card",
  "desc": "A card desc",
  "logo": "https://example.com/logo.png",
  "link": "https://example.com",
  "color": "#000"
}
\`\`\`
`,
      {},
    )

    expect(result1).toContain('VPCard')
    expect(result1).toMatchSnapshot('yaml')
    expect(result2).toContain('VPCard')
    expect(result2).toMatchSnapshot('json')
  })

  it('should not throw with invalid syntax', () => {
    const result1 = md.render(
      `
\`\`\`component VPCard
title: a
title: b
\`\`\`
`,
      {},
    )

    const result2 = md.render(
      `
\`\`\`component VPCard
title: a
title: b
\`\`\`
`,
      {},
    )

    expect(result1).toBe('')
    expect(result2).toBe('')
  })

  it('should drop when receiving a invalid syntax', () => {
    const result = md.render(
      `
\`\`\`component VPCard
{a:1}
\`\`\`
`,
      {},
    )

    expect(result).toMatch('')
  })

  it('should not break markdown fence', () => {
    const result = md.render(
      `
\`\`\`js
const a = 1;
\`\`\`
`,
      {},
    )

    expect(result).toMatch(/<pre.*>[\s\S]*<\/pre>/u)
    expect(result).toMatchSnapshot()
  })

  it('should escape ampersands and single quotes in props', () => {
    const result = md.render(
      `
\`\`\`component VPCard
title: "a & b"
desc: "it's"
\`\`\`
`,
      {},
    )

    expect(result).toBe(
      `<VPCard v-bind='{"title":"a &#38; b","desc":"it&#39;s"}' />`,
    )
  })

  it('should accept whitespace between fence name and component name', () => {
    const result = md.render(
      `
\`\`\`component   VPCard
text: a
\`\`\`
`,
      {},
    )

    expect(result).toContain(`<VPCard v-bind='`)
  })

  it('should accept namespaced component names', () => {
    const result = md.render(
      `
\`\`\`component Foo.Bar
text: a
\`\`\`
`,
      {},
    )

    expect(result).toBe(`<Foo.Bar v-bind='{"text":"a"}' />`)
  })

  it('should drop component fences without a name', () => {
    const error = vi.spyOn(logger, 'error').mockImplementation(() => {})

    const result = md.render(
      `
\`\`\`component
text: a
\`\`\`
`,
      {},
    )

    expect(result).toBe('')
    expect(error).toHaveBeenCalledWith('Invalid component name ""')

    error.mockRestore()
  })

  it('should drop component fences with an invalid name', () => {
    const error = vi.spyOn(logger, 'error').mockImplementation(() => {})

    const result = md.render(
      `
\`\`\`component Badge<X>
text: a
\`\`\`
`,
      {},
    )

    expect(result).toBe('')
    expect(error).toHaveBeenCalledWith('Invalid component name "Badge<X>"')

    error.mockRestore()
  })

  it('should drop component fences whose props are an array', () => {
    const error = vi.spyOn(logger, 'error').mockImplementation(() => {})

    const result = md.render(
      `
\`\`\`component VPCard
- a
- b
\`\`\`
`,
      {},
    )

    expect(result).toBe('')
    expect(error).toHaveBeenCalledWith('Invalid VPCard config:\n- a\n- b\n\n')

    error.mockRestore()
  })

  it('should drop component fences whose props are not an object', () => {
    const error = vi.spyOn(logger, 'error').mockImplementation(() => {})

    const result = md.render(
      `
\`\`\`component VPCard
hello
\`\`\`
`,
      {},
    )

    expect(result).toBe('')
    expect(error).toHaveBeenCalledWith('Invalid VPCard config:\nhello\n\n')

    error.mockRestore()
  })
})

describe(stringifyProp, () => {
  it('should escape ampersands before single quotes', () => {
    expect(stringifyProp({ text: "'5 & '6" })).toBe(
      '{"text":"&#39;5 &#38; &#39;6"}',
    )
  })
})
