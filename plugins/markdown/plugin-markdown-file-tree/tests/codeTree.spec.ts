import { container } from '@mdit/plugin-container'
import { codeBlockTitle } from '@vuepress/highlighter-helper'
import markdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'

import { codeTree } from '../src/node/codeTree/codeTree.js'

describe(codeTree, () => {
  const md = markdownIt({ linkify: true }).use(codeTree)

  it('should render code tree', () => {
    const content = `\
::: code-tree title="Vue App" height="400px" entry="src/main.ts"
\`\`\`ts title="src/utils.ts"
export const foo = 'foo'
\`\`\`

\`\`\`ts title="src/main.ts"
console.log('main')
\`\`\`

\`\`\`json title="package.json"
{}
\`\`\`
:::
`
    const result = md.render(content)

    expect(result).toContain(
      '<VPCodeTree title="Vue App" height="400px" entry="src/main.ts">',
    )
    expect(result).toContain('<template #file-tree>')
    expect(result).toContain('</VPCodeTree>')
    expect(result).toMatchSnapshot()
  })

  it('should build file tree from file paths', () => {
    const content = `\
::: code-tree
\`\`\`vue title="src/components/HelloWorld.vue"
\`\`\`

\`\`\`vue title="src/App.vue"
\`\`\`

\`\`\`ts title="src/main.ts"
\`\`\`

\`\`\`json title="package.json"
\`\`\`
:::
`
    const result = md.render(content)

    expect(result).toContain(
      '<VPCodeTree height="320px" entry="src/components/HelloWorld.vue">',
    )
    expect(result).toContain(
      '<VPFileTreeNode type="folder" filename="src" filepath="src" :level="0" expanded icon="vscode-icons:folder-type-src">',
    )
    expect(result).toContain(
      '<VPFileTreeNode type="file" filename="App.vue" filepath="src/App.vue" :level="1" icon="vscode-icons:file-type-vue">',
    )
    expect(result).toContain(
      '<VPFileTreeNode type="file" filename="main.ts" filepath="src/main.ts" :level="1" icon="vscode-icons:file-type-typescript">',
    )
    expect(result).toContain(
      '<VPFileTreeNode type="file" filename="package.json" filepath="package.json" :level="0" icon="vscode-icons:file-type-npm">',
    )
  })

  it('should use the file marked with :active as entry', () => {
    const content = `\
::: code-tree entry="src/index.ts"
\`\`\`ts title="src/index.ts"
\`\`\`

\`\`\`ts title="src/utils.ts" :active
\`\`\`
:::
`
    const result = md.render(content)

    expect(result).toContain('<VPCodeTree height="320px" entry="src/utils.ts">')
  })

  it('should fallback to the first file when entry does not exist', () => {
    const content = `\
::: code-tree entry="src/not-exist.ts"
\`\`\`ts title="src/index.ts"
\`\`\`

\`\`\`ts title="src/utils.ts"
\`\`\`
:::
`
    const result = md.render(content)

    expect(result).toContain('<VPCodeTree height="320px" entry="src/index.ts">')
  })

  it('should ignore code blocks without title', () => {
    const content = `\
::: code-tree
\`\`\`ts
const foo = 'foo'
\`\`\`

\`\`\`ts title="src/index.ts"
\`\`\`
:::
`
    const result = md.render(content)

    expect(result).toContain('<VPCodeTree height="320px" entry="src/index.ts">')
    expect(result).toContain(
      '<VPFileTreeNode type="folder" filename="src" filepath="src" :level="0" expanded icon="vscode-icons:folder-type-src">',
    )
    // Only the code block with a title is added to the file tree
    expect(result.match(/<VPFileTreeNode/gu)).toHaveLength(2)
  })

  it('should not render file tree when no code block has title', () => {
    const content = `\
::: code-tree
\`\`\`ts
const foo = 'foo'
\`\`\`
:::
`
    const result = md.render(content)

    expect(result).toContain('<VPCodeTree height="320px">')
    expect(result).not.toContain('file-tree')
  })

  it('should not be broken by nested containers', () => {
    const markdown = markdownIt({ linkify: true }).use(codeTree)

    // A nested container, whose content is tokenized as usual blocks
    container(markdown, {
      name: 'hint',
      openRenderer: () => '<div class="hint">',
      closeRenderer: () => '</div>',
    })

    const content = `\
:::: code-tree entry="src/index.ts"
::: hint
A nested container.
:::

\`\`\`ts title="src/index.ts"
\`\`\`
::::
`
    const result = markdown.render(content)

    expect(result).toContain('<VPCodeTree height="320px" entry="src/index.ts">')
    expect(result).toContain('A nested container.')
    expect(result).toContain('filepath="src/index.ts"')
  })

  it('should escape attributes', () => {
    const content = `\
::: code-tree title="A & B"
\`\`\`ts title="a&b.ts"
\`\`\`
:::
`
    const result = md.render(content)

    expect(result).toContain('<VPCodeTree title="A &amp; B"')
    expect(result).toContain('filepath="a&amp;b.ts"')
  })

  it('should support a number height', () => {
    const markdown = markdownIt({ linkify: true }).use(codeTree, {
      height: 400,
    })

    expect(markdown.render('::: code-tree\n:::\n')).toContain('height="400px"')
  })

  it('should treat a bare number height of the container as pixels', () => {
    const markdown = markdownIt({ linkify: true }).use(codeTree)

    expect(markdown.render('::: code-tree height="400"\n:::\n')).toContain(
      'height="400px"',
    )
    expect(markdown.render('::: code-tree height="40%"\n:::\n')).toContain(
      'height="40%"',
    )
  })

  it('should trim the file path of a code block', () => {
    const content = `\
::: code-tree
\`\`\`ts title=" src/index.ts "
\`\`\`
:::
`
    const result = md.render(content)

    // Keep it in sync with the rendered code block title
    expect(result).toContain('<VPCodeTree height="320px" entry="src/index.ts">')
    expect(result).toContain('filepath="src/index.ts"')
    expect(result).toContain('icon="vscode-icons:file-type-typescript"')
  })

  it('should apply the default height', () => {
    expect(md.render('::: code-tree\n:::\n')).toContain('height="320px"')
  })

  it('should not resolve the icons when they are disabled', () => {
    const content = `\
::: code-tree
\`\`\`ts title="src/index.ts"
\`\`\`
:::
`
    const result = markdownIt().use(codeTree, { icons: false }).render(content)

    expect(result).not.toContain('icon=')
  })

  it('should work with the code block title of the highlighter', () => {
    // The client relies on the markup rendered by the highlighter, which wraps
    // the code block with a `.vp-code-block-with-title` element.
    const markdown = markdownIt({ linkify: true })
      .use(codeBlockTitle, { codeBlockTitle: true })
      .use(codeTree)

    const result = markdown.render(`\
::: code-tree entry="src/index.ts"
\`\`\`ts title="src/index.ts"
export const foo = 'foo'
\`\`\`
:::
`)

    expect(result).toContain(
      '<div class="vp-code-block-title-bar" data-title="src/index.ts">',
    )
    // The wrapper is a direct child of the code tree, which is required by the
    // styles that hide the inactive code blocks
    expect(result).toMatch(
      /<VPCodeTree[^>]*>(?:<template #file-tree>.*?<\/template>)?<div class="vp-code-block-with-title(?: active)?">/su,
    )
    expect(result).toContain('</VPCodeTree>')
  })

  it('should mark the entry code block as active in the rendered HTML', () => {
    const markdown = markdownIt({ linkify: true })
      .use(codeBlockTitle, { codeBlockTitle: true })
      .use(codeTree)

    const result = markdown.render(`\
::: code-tree entry="src/main.ts"
\`\`\`ts title="src/utils.ts"
export const foo = 'foo'
\`\`\`

\`\`\`ts title="src/main.ts"
console.log('main')
\`\`\`
:::
`)

    // The entry code block is marked while the Markdown is rendered, so that
    // it is displayed in the SSR output
    expect(
      result.match(/<div class="vp-code-block-with-title[^"]*">/gu),
    ).toStrictEqual([
      '<div class="vp-code-block-with-title">',
      '<div class="vp-code-block-with-title active">',
    ])
    expect(result).toMatch(
      /<div class="vp-code-block-with-title active">\s*<div class="vp-code-block-title-bar" data-title="src\/main\.ts">/u,
    )
  })

  it('should mark the :active code block as active in the rendered HTML', () => {
    const markdown = markdownIt({ linkify: true })
      .use(codeBlockTitle, { codeBlockTitle: true })
      .use(codeTree)

    const result = markdown.render(`\
::: code-tree entry="src/main.ts"
\`\`\`ts title="src/main.ts"
console.log('main')
\`\`\`

\`\`\`ts title="src/utils.ts" :active
export const foo = 'foo'
\`\`\`
:::
`)

    expect(result).toMatch(
      /<div class="vp-code-block-with-title active">\s*<div class="vp-code-block-title-bar" data-title="src\/utils\.ts">/u,
    )
  })

  it('should mark the entry code block when registered before the highlighter', () => {
    const markdown = markdownIt({ linkify: true })
      .use(codeTree)
      .use(codeBlockTitle, { codeBlockTitle: true })

    const result = markdown.render(`\
::: code-tree entry="src/main.ts"
\`\`\`ts title="src/utils.ts"
export const foo = 'foo'
\`\`\`

\`\`\`ts title="src/main.ts"
console.log('main')
\`\`\`
:::
`)

    expect(
      result.match(/<div class="vp-code-block-with-title[^"]*">/gu),
    ).toStrictEqual([
      '<div class="vp-code-block-with-title">',
      '<div class="vp-code-block-with-title active">',
    ])
  })

  it('should only mark the first block when several blocks have the entry title', () => {
    const markdown = markdownIt({ linkify: true })
      .use(codeBlockTitle, { codeBlockTitle: true })
      .use(codeTree)

    const result = markdown.render(`\
::: code-tree entry="main.ts"
\`\`\`ts title="main.ts"
console.log('main')
\`\`\`

\`\`\`ts title="main.ts"
console.log('duplicate')
\`\`\`
:::
`)

    expect(
      result.match(/<div class="vp-code-block-with-title[^"]*">/gu),
    ).toStrictEqual([
      '<div class="vp-code-block-with-title active">',
      '<div class="vp-code-block-with-title">',
    ])
  })

  it('should restore the active file after a nested code tree', () => {
    const markdown = markdownIt({ linkify: true })
      .use(codeBlockTitle, { codeBlockTitle: true })
      .use(codeTree)
    const env = {}

    const result = markdown.render(
      `\
:::: code-tree entry="outer.ts"
\`\`\`ts title="outer.ts"
outer
\`\`\`

::: code-tree entry="inner.ts"
\`\`\`ts title="inner.ts"
inner
\`\`\`
:::
::::
`,
      env,
    )

    expect(
      result.match(/<div class="vp-code-block-with-title active">/gu),
    ).toHaveLength(2)
    expect(result).toMatch(
      /<div class="vp-code-block-with-title active">\s*<div class="vp-code-block-title-bar" data-title="outer\.ts">/u,
    )
    expect(result).toMatch(
      /<div class="vp-code-block-with-title active">\s*<div class="vp-code-block-title-bar" data-title="inner\.ts">/u,
    )
    // The env of the page is restored after the code trees
    expect(env).not.toHaveProperty('codeTreeActiveFile')
    expect(env).not.toHaveProperty('codeTreeActiveFileStack')
  })

  it('should not affect other containers', () => {
    const result = md.render('::: file-tree\n- src\n:::\n')

    expect(result).not.toContain('<VPCodeTree')
  })
})
