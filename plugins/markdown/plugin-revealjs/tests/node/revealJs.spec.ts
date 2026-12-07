import markdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'

import { revealJs } from '../../src/node/revealJs.js'

const demo = `
## Slide 1

A paragraph with some text and a [link](https://mister-hope.com)

---

## Slide 2

- Item 1
- Item 2

---

## Slide 3.1

\`\`\`js
const a = 1;
\`\`\`

--

## Slide 3.2

$$
J(\\theta_0,\\theta_1) = \\sum_{i=0}
$$
`

describe(revealJs, () => {
  const md = markdownIt({ linkify: true }).use(revealJs)

  it('should render', () => {
    const renderResult = md.render(`
@slidestart
${demo}
@slideend
`)

    expect(renderResult).toMatch(
      /<RevealJs code=".*?" theme=".*?"><\/RevealJs>/u,
    )
    expect(renderResult).toMatchSnapshot()
  })

  it('should escape the theme attribute', () => {
    const renderResult = md.render(`
@slidestart beige" onmouseover="alert(1) & <b>
# Slide 1
@slideend
`)

    expect(renderResult).toContain(
      'theme="beige&quot; onmouseover=&quot;alert(1) &amp; &lt;b&gt;"',
    )
    expect(renderResult).not.toContain('theme="beige" onmouseover=')
  })

  it('should not inject markup through the theme attribute', () => {
    const renderResult = md.render(`
@slidestart "><img src=x onerror=alert(1)>
# Slide 1
@slideend
`)

    expect(renderResult).toContain(
      'theme="&quot;&gt;&lt;img src=x onerror=alert(1)&gt;"',
    )
    expect(renderResult).not.toContain('<img')
  })

  it('should not render', () => {
    const cases = [
      `
${demo}
`,
      `
@slidestar
${demo}
@slideend
`,
    ]

    cases.forEach((caseContent) => {
      const result = md.render(caseContent)

      expect(result).not.toContain('RevealJs')
    })
  })
})
