import markdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'

import { tabs } from '../../src/node/tabs.js'
import { extractTabId, extractTabsData } from './helpers.js'

const md = markdownIt({ linkify: true }).use(tabs)

const renderTabs = (titles: string[]): string =>
  md.render(
    `::: tabs\n\n${titles
      .map((title) => `@tab ${title}\n\ncontent`)
      .join('\n\n')}\n\n:::`,
  )

describe(tabs, () => {
  it('should resolve reference links in tab titles', () => {
    const html = md.render(
      `::: tabs

@tab [Docs][docs]

content

[docs]: https://example.com

:::
`,
      { filePathRelative: 'guide/index.md' },
    )

    expect(html).toContain('<a href="https://example.com">Docs</a>')
  })

  it('should render single block', () => {
    expect(
      md.render(`
::: tabs

@tab js

\`\`\`js
const a = 1;
\`\`\`

:::
    `),
    ).toMatchSnapshot('loose')

    expect(
      md.render(`
::: tabs
@tab js
\`\`\`js
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('tight')
  })

  it('should render multiple block', () => {
    expect(
      md.render(`
::: tabs

@tab js

\`\`\`js
const a = 1;
\`\`\`

@tab ts

\`\`\`ts
const a = 1;
\`\`\`

:::
`),
    ).toMatchSnapshot('loose')

    expect(
      md.render(`
::: tabs
@tab js
\`\`\`js
const a = 1;
\`\`\`
@tab ts
\`\`\`ts
const a = 1;
\`\`\`
:::
`),
    ).toMatchSnapshot('tight')
  })

  it('should support tabs id', () => {
    expect(
      md.render(`
::: tabs#event

@tab js

\`\`\`js
const a = 1;
\`\`\`

:::
    `),
    ).toMatchSnapshot('id')

    expect(
      md.render(`
::: tabs#event-id
@tab js
\`\`\`js
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('complex id')

    expect(
      md.render(`
::: tabs#id with space
@tab js
\`\`\`js
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('id with space')

    expect(
      md.render(`
::: tabs # id starts and having space in the end
@tab js
\`\`\`js
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('id starts and having space in the end')
  })

  it('should support active', () => {
    expect(
      md.render(`
::: tabs

@tab:active js

\`\`\`js
const a = 1;
\`\`\`

:::
    `),
    ).toMatchSnapshot('active loose')

    expect(
      md.render(`
::: tabs
@tab:active js
\`\`\`js
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('active tight')

    expect(
      md.render(`
::: tabs

@tab js

\`\`\`js
const a = 1;
\`\`\`

@tab:active ts

\`\`\`ts
const a = 1;
\`\`\`

:::
    `),
    ).toMatchSnapshot('active multiple')

    expect(
      md.render(`
::: tabs
@tab js
\`\`\`js
const a = 1;
\`\`\`
@tab:active ts
\`\`\`ts
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('active tight')
  })

  it('should ignore other items', () => {
    expect(
      md.render(`
::: tabs

\`\`\`coffee
const a = 1;
\`\`\`

@tab:active js

\`\`\`js
const a = 1;
\`\`\`

\`\`\`ts
const a = 1;
\`\`\`

:::
    `),
    ).toMatchSnapshot('loose')

    expect(
      md.render(`
::: tabs
\`\`\`coffee
const a = 1;
\`\`\`
@tab:active js
\`\`\`js
const a = 1;
\`\`\`
\`\`\`ts
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('tight')
  })

  it('should keep special characters in default ids', () => {
    const cases = ['A "x"', "it's", 'Tom & Jerry', '**bold**']
    const output = renderTabs(cases)
    const { raw, data } = extractTabsData(output, 'VPTabs')

    expect(output.startsWith("<VPTabs :data='")).toBe(true)
    expect(output).toContain('</VPTabs>')
    expect(data.map(({ id }) => id)).toStrictEqual(cases)

    // Titles are still rendered as inline markdown in the title slots.
    expect(output).toContain('<strong>bold</strong>')

    // A title quote is JSON-escaped instead of entity-encoded, and every `&`
    // left in the attribute starts an entity emitted by stringifyProp.
    expect(raw).not.toContain('&quot;')
    expect(raw).not.toContain('&amp;')
    expect(raw).toContain(String.raw`A \"x\"`)
    expect(raw.replaceAll('&#38;', '').replaceAll('&#39;', '')).not.toContain(
      '&',
    )
  })

  it('should escape special characters in the container id', () => {
    const output = md.render('::: tabs#a"b&c<d\n\n@tab js\n\ncontent\n\n:::')

    expect(extractTabId(output)).toBe('a"b&c<d')
  })
})
