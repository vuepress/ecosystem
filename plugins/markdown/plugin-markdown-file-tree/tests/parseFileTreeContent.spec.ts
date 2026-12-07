import { describe, expect, it } from 'vitest'

import { parseFileTreeContent } from '../src/node/parseFileTreeContent.js'
import type { FileTreeNode } from '../src/node/types.js'

interface NodeShape {
  filename: string
  level: number
  children: NodeShape[]
}

const getShape = (nodes: FileTreeNode[]): NodeShape[] =>
  nodes.map(({ filename, level, children }) => ({
    filename,
    level,
    children: getShape(children),
  }))

const getLevels = (nodes: FileTreeNode[]): number[] =>
  nodes.flatMap(({ level, children }) => [level, ...getLevels(children)])

describe(parseFileTreeContent, () => {
  it('should nest items by indentation', () => {
    const content = `- a
  - b
    - c
- d`

    expect(getShape(parseFileTreeContent(content))).toStrictEqual([
      {
        filename: 'a',
        level: 0,
        children: [
          {
            filename: 'b',
            level: 1,
            children: [{ filename: 'c', level: 2, children: [] }],
          },
        ],
      },
      { filename: 'd', level: 0, children: [] },
    ])
  })

  it('should support every unordered list marker', () => {
    const content = `* a
+ b
  * c`

    expect(getShape(parseFileTreeContent(content))).toStrictEqual([
      {
        filename: 'a',
        level: 0,
        children: [],
      },
      {
        filename: 'b',
        level: 0,
        children: [{ filename: 'c', level: 1, children: [] }],
      },
    ])
  })

  it('should nest items indented with four spaces', () => {
    const content = `- a
    - b
- c`

    expect(getShape(parseFileTreeContent(content))).toStrictEqual([
      {
        filename: 'a',
        level: 0,
        children: [{ filename: 'b', level: 1, children: [] }],
      },
      { filename: 'c', level: 0, children: [] },
    ])
  })

  it('should count a tab as a tab stop', () => {
    expect(getLevels(parseFileTreeContent('- a\n\t- b'))).toStrictEqual([0, 1])

    // two spaces followed by a tab is the same width as four spaces
    expect(getShape(parseFileTreeContent('  \t- a\n    - b'))).toStrictEqual([
      { filename: 'a', level: 0, children: [] },
      { filename: 'b', level: 0, children: [] },
    ])
  })

  it('should not produce a negative level when a later item is indented less', () => {
    const content = `  - a
- b
  - c`

    expect(getShape(parseFileTreeContent(content))).toStrictEqual([
      { filename: 'a', level: 0, children: [] },
      { filename: 'b', level: 0, children: [] },
      { filename: 'c', level: 0, children: [] },
    ])
  })

  it('should attach an item to the closest shallower item', () => {
    const content = `- a
    - b
  - c`

    expect(getShape(parseFileTreeContent(content))).toStrictEqual([
      {
        filename: 'a',
        level: 0,
        children: [
          { filename: 'b', level: 1, children: [] },
          { filename: 'c', level: 1, children: [] },
        ],
      },
    ])
  })

  it('should keep levels equal to the nesting depth', () => {
    expect(getLevels(parseFileTreeContent('- a\n      - b'))).toStrictEqual([
      0, 1,
    ])
  })

  it('should ignore lines that are not list items', () => {
    const content = `Intro

- a
**bold text**
- b`

    expect(getShape(parseFileTreeContent(content))).toStrictEqual([
      { filename: 'a', level: 0, children: [] },
      { filename: 'b', level: 0, children: [] },
    ])
  })

  it('should parse bold file names as focused nodes', () => {
    const nodes = parseFileTreeContent('- **README.md**')

    expect(nodes).toHaveLength(1)
    expect(nodes[0]).toMatchObject({ filename: 'README.md', focus: true })
  })

  it('should parse a focused file name followed directly by a comment', () => {
    const nodes = parseFileTreeContent('- **README.md**# a README file')

    expect(nodes[0]).toMatchObject({
      filename: 'README.md',
      focus: true,
      comment: '# a README file',
    })
  })

  it('should keep a `#` inside a focused file name', () => {
    const nodes = parseFileTreeContent('- **issue#123.md** # a README file')

    expect(nodes[0]).toMatchObject({
      filename: 'issue#123.md',
      focus: true,
      comment: '# a README file',
    })
  })

  it('should return an empty tree for empty content', () => {
    expect(parseFileTreeContent('')).toStrictEqual([])
  })
})
