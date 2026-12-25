import markdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'

import { fileTree } from '../src/node/fileTree.js'

describe(fileTree, () => {
  const md = markdownIt({ linkify: true }).use(fileTree)

  it('should interrupt a paragraph', () => {
    const result = md.render(`Some text
::: file-tree
- file1.js
:::
`)

    expect(result).toContain('<VPFileTree>')
    expect(result).not.toContain('::: file-tree')
  })

  it('should keep the token range within the document when unclosed', () => {
    const tokens = md.parse('::: file-tree\n- file1.js', {})
    const containerToken = tokens.find(
      (token) => token.type === 'file-tree_container',
    )

    expect(containerToken?.map).toStrictEqual([0, 2])
  })

  it('should render comments with the markdown env', () => {
    let linkEnv: unknown

    md.renderer.rules.link_open = (
      _tokens,
      _index,
      _options,
      env,
      _self,
    ): string => {
      linkEnv = env

      return '<a>'
    }

    try {
      const result = md.render(
        `::: file-tree
- file1.js # see [docs](./docs.md)
:::
`,
        { filePathRelative: 'guide/index.md' },
      )

      expect(result).toContain(
        '<template #comment># see <a>docs</a></template>',
      )
      expect(linkEnv).toMatchObject({ filePathRelative: 'guide/index.md' })
    } finally {
      delete md.renderer.rules.link_open
    }
  })

  it('should render basic file tree', () => {
    const content = `
::: file-tree
- file1.js
- file2.ts
:::
`
    const result = md.render(content)

    expect(result).toContain('<VPFileTree>')
    expect(result).toContain('filename="file1.js"')
    expect(result).toContain('filename="file2.ts"')
    expect(result).toContain('type="file"')
    expect(result).toMatchSnapshot()
  })

  it('should render nested structure', () => {
    const content = `
::: file-tree
- folder/
  - file1.js
- file2.ts
:::
`
    const result = md.render(content)

    expect(result).toContain('type="folder"')
    expect(result).toContain('filename="folder"')
    expect(result).toContain('level="1"')
    // folder/ implies collapsed
    expect(result).not.toContain('expanded')
    expect(result).toMatchSnapshot()
  })

  it('should render expanded folder', () => {
    const content = `
::: file-tree
- folder
  - file.js
:::
`
    const result = md.render(content)

    expect(result).toContain('expanded')
    expect(result).toMatchSnapshot()
  })

  it('should render with title', () => {
    const content = `
::: file-tree My Project
- file.txt
:::
`
    const result = md.render(content)

    expect(result).toContain('<VPFileTree title="My Project">')
    expect(result).toMatchSnapshot()
  })

  it('should handle comments', () => {
    const content = `
::: file-tree
- file.js # This is a comment
:::
`
    const result = md.render(content)

    expect(result).toContain('This is a comment')
    expect(result).toMatchSnapshot()
  })

  it('should keep inline code and HTML entities in a comment', () => {
    const content = `
::: file-tree
- file.js # see \`#private\` and it&#39;s fine
:::
`
    const result = md.render(content)

    // `#` is inert in inline Markdown, so it must reach the inline code as is
    expect(result).toContain('<code>#private</code>')
    expect(result).not.toContain(String.raw`\#`)
    // the entity must be decoded once, not twice
    expect(result).toContain("it's fine")
    expect(result).not.toContain('&amp;#39;')
  })

  it('should parse a focused file with a comment without a space', () => {
    const content = `
::: file-tree
- **file.js**# a comment
:::
`
    const result = md.render(content)

    expect(result).toContain('filename="file.js"')
    expect(result).toContain('focus')
    expect(result).toContain('<template #comment># a comment</template>')
  })

  it('should not treat a longer container name as the file tree', () => {
    const content = `
::: file-tree-custom
- file.js
:::
`
    const result = md.render(content)

    expect(result).not.toContain('<VPFileTree')
    expect(result).toContain('file-tree-custom')
  })

  it('should handle focus', () => {
    const content = `
::: file-tree
- **file.js**
:::
`
    const result = md.render(content)

    expect(result).toContain('focus')
    expect(result).toMatchSnapshot()
  })

  it('should handle diff', () => {
    const content = `
::: file-tree
- ++ added.js
- -- removed.js
:::
`
    const result = md.render(content)

    expect(result).toContain('diff="add"')
    expect(result).toContain('diff="remove"')
    expect(result).toMatchSnapshot()
  })

  it('should handle empty folder with ellipsis', () => {
    const content = `
::: file-tree
- empty-folder/
:::
`
    const result = md.render(content)

    expect(result).toContain('filename="…"')
    expect(result).toMatchSnapshot()
  })

  it('should treat a `...` child as a placeholder', () => {
    const content = `
::: file-tree
- folder
  - ...
:::
`
    const result = md.render(content)

    expect(result).toContain('filename="..."')
    // the folder only holds a placeholder, so it is treated as empty
    expect(result).toContain(' empty')
  })

  it('should support every unordered list marker', () => {
    const content = `
::: file-tree
* file1.js
+ file2.ts
:::
`
    const result = md.render(content)

    expect(result).toContain('filename="file1.js"')
    expect(result).toContain('filename="file2.ts"')
  })

  it('should not produce a negative level when a later item is indented less', () => {
    const content = `
::: file-tree
  - file1.js
- file2.ts
:::
`
    const result = md.render(content)

    expect(result).toContain('filename="file1.js"')
    expect(result).toContain('filename="file2.ts"')
    expect(result).toContain(':level="0"')
    expect(result).not.toContain(':level="-')
  })

  it('should not resolve the icons when they are disabled', () => {
    const content = `
::: file-tree
- file1.ts
- folder
  - file2.ts
:::
`
    const result = markdownIt().use(fileTree, { icons: false }).render(content)

    expect(result).not.toContain('icon=')
  })
})
