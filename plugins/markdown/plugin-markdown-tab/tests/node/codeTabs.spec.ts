import markdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'
import { createMarkdown } from 'vuepress/markdown'

import { codeTabs } from '../../src/node/codeTabs.js'
import { extractTabId, extractTabsData } from './helpers.js'

const md = markdownIt({ linkify: true }).use(codeTabs)

const renderCodeTabs = (titles: string[]): string =>
  md.render(
    `::: code-tabs\n\n${titles
      .map(
        (title, index) =>
          `@tab ${title}\n\n\`\`\`js\nconst a = ${index};\n\`\`\``,
      )
      .join('\n\n')}\n\n:::`,
  )

describe('code tabs', () => {
  it('should resolve reference links in tab titles', () => {
    const html = md.render(
      `::: code-tabs

@tab [Docs][docs]

\`\`\`js
const a = 1;
\`\`\`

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
::: code-tabs

@tab js

\`\`\`js
const a = 1;
\`\`\`

:::
    `),
    ).toMatchSnapshot('loose')

    expect(
      md.render(`
::: code-tabs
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
::: code-tabs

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
::: code-tabs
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

  it('should support id', () => {
    expect(
      md.render(`
::: code-tabs#event

@tab js

\`\`\`js
const a = 1;
\`\`\`

:::
    `),
    ).toMatchSnapshot('simple id')

    expect(
      md.render(`
::: code-tabs#event-id
@tab js
\`\`\`js
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('id with dash')

    expect(
      md.render(`
::: code-tabs#id with space
@tab js
\`\`\`js
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('id with space')

    expect(
      md.render(`
::: code-tabs # id starts and having space in the end
@tab js
\`\`\`js
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('id with space in the start and end')
  })

  it('should support active', () => {
    expect(
      md.render(`
::: code-tabs

@tab:active js

\`\`\`js
const a = 1;
\`\`\`

:::
    `),
    ).toMatchSnapshot('loose')

    expect(
      md.render(`
::: code-tabs
@tab:active js
\`\`\`js
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('tight')

    expect(
      md.render(`
::: code-tabs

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
    ).toMatchSnapshot('multiple loose')

    expect(
      md.render(`
::: code-tabs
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
    ).toMatchSnapshot('multiple tight')
  })

  it('should support value', () => {
    expect(
      md.render(`
::: code-tabs

@tab js#javascript

\`\`\`js
const a = 1;
\`\`\`

:::
    `),
    ).toMatchSnapshot('loose')

    expect(
      md.render(`
::: code-tabs
@tab:active js#javascript
\`\`\`js
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('tight')

    expect(
      md.render(`
::: code-tabs

@tab js#js

\`\`\`js
const a = 1;
\`\`\`

@tab:active ts #typescript

\`\`\`ts
const a = 1;
\`\`\`

:::
    `),
    ).toMatchSnapshot('multiple loose')

    expect(
      md.render(`
::: code-tabs
@tab js #javascript
\`\`\`js
const a = 1;
\`\`\`
@tab:active ts #typescript
\`\`\`ts
const a = 1;
\`\`\`
:::
    `),
    ).toMatchSnapshot('multiple tight')
  })

  it('should ignore other items', () => {
    expect(
      md.render(`
::: code-tabs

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
::: code-tabs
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

    expect(
      md.render(`
::: code-tabs

@tab js

A text

\`\`\`js
const a = 1;
\`\`\`

Another text

@tab:active ts

Another text again

\`\`\`ts
const a = 1;
\`\`\`

Another text again

:::
    `),
    ).toMatchSnapshot('complex loose')

    expect(
      md.render(`
::: code-tabs
@tab js
A text
\`\`\`js
const a = 1;
\`\`\`
Another text
@tab:active ts
Another text again
\`\`\`ts
const a = 1;
\`\`\`
Another text again
:::
    `),
    ).toMatchSnapshot('complex tight')
  })

  it('should work with code import', () => {
    const markdown = createMarkdown()

    markdown.use(codeTabs)

    expect(
      markdown.render(`
::: code-tabs
@tab js
\`\`\`js
const a = 1;
\`\`\`
@tab:active ts
@[code](./not-exist.spec.ts)
:::
`),
    ).toMatchSnapshot()
  })

  it('should keep special characters in default ids', () => {
    const cases = ['A "x"', "it's", 'Tom & Jerry', '**bold**']
    const output = renderCodeTabs(cases)
    const { raw, data } = extractTabsData(output, 'VPCodeTabs')

    expect(output.startsWith("<VPCodeTabs :data='")).toBe(true)
    expect(output).toContain('</VPCodeTabs>')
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

  it('should not mutate the current tab_open token while hiding elements', () => {
    const env: Record<string, unknown> = {}
    const tokens = md.parse(
      `::: code-tabs

@tab js

\`\`\`js
const a = 1;
\`\`\`

@tab ts

\`\`\`ts
const a = 2;
\`\`\`
:::`,
      env,
    )
    const tabOpenIndexes = tokens
      .keys()
      .filter((index) => tokens[index].type === 'code-tabs_tab_open')
      .toArray()

    expect(tabOpenIndexes).toHaveLength(2)

    md.renderer.render(tokens, md.options, env)

    for (const index of tabOpenIndexes) {
      expect(tokens[index]).toMatchObject({
        type: 'code-tabs_tab_open',
        hidden: false,
      })
    }
  })

  it('should escape special characters in the container id', () => {
    const output = md.render(
      '::: code-tabs#a"b&c<d\n\n@tab js\n\ncontent\n\n:::',
    )

    expect(extractTabId(output)).toBe('a"b&c<d')
  })
})
