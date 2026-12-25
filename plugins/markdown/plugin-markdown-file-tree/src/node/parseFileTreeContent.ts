import { removeEndingSlash } from 'vuepress/shared'

import type { FileTreeNode, FileTreeNodeProps } from './types.js'

// The file name may be followed by the end of the line, a comment, or whitespace.
const FOCUS_RE = /^\*\*(?<filename>.*)\*\*(?=$|#|\s)/u
// An unordered list item, with any of the three Markdown markers. The marker
// must be followed by whitespace or the end of the line, so that bold text such
// as `**README.md**` is not mistaken for a list item. The lookahead keeps the
// pattern linear on a long run of whitespace.
const LIST_ITEM_RE = /^(?<indent>[ \t]*)[-*+](?=[ \t]|$)(?<info>.*)$/u
// A tab advances to the next tab stop, as in CommonMark.
const TAB_WIDTH = 4

/**
 * Parse the info string of a single node to extract attributes such as file
 * name, comments, and type.
 *
 * 解析单个节点的信息字符串以提取属性，如文件名、注释和类型。
 *
 * @example
 *   parseFileTreeNodeInfo('src/index.ts # entry file')
 *   parseFileTreeNodeInfo('**README.md**')
 *   parseFileTreeNodeInfo('++ src/')
 *
 * @param rawInfo - Node description string / 节点描述字符串
 * @returns File tree node attributes / 文件树节点属性
 */
export const parseFileTreeNodeInfo = (rawInfo: string): FileTreeNodeProps => {
  let filename = ''
  let focus = false
  let expanded = true
  let type: FileTreeNodeProps['type'] = 'file'
  let diff: FileTreeNodeProps['diff']
  let info = rawInfo

  if (info.startsWith('++')) {
    info = info.slice(2).trim()
    diff = 'add'
  } else if (info.startsWith('--')) {
    info = info.slice(2).trim()
    diff = 'remove'
  }

  info = info.replace(FOCUS_RE, (_, matched: string) => {
    filename = matched
    focus = true
    return ''
  })

  if (filename === '' && !focus) {
    const sharpIndex = info.indexOf('#')
    filename = info.slice(0, sharpIndex === -1 ? info.length : sharpIndex)
    info = sharpIndex === -1 ? '' : info.slice(sharpIndex)
  }

  const comment = info.trim()

  if (filename.endsWith('/')) {
    type = 'folder'
    expanded = false
    filename = removeEndingSlash(filename)
  }

  return { filename, comment, focus, expanded, type, diff }
}

/**
 * Get the indentation width of a line, counting a tab as the distance to the
 * next tab stop.
 *
 * 获取一行的缩进宽度，制表符按到下一个制表位计算。
 *
 * @param indent - The leading whitespace of a line / 一行的前导空白
 * @returns The indentation width in columns / 缩进宽度（列）
 */
const getIndentWidth = (indent: string): number => {
  let width = 0

  for (const char of indent)
    width = char === '\t' ? width + TAB_WIDTH - (width % TAB_WIDTH) : width + 1

  return width
}

/**
 * Parse the original file tree content into a node tree structure
 *
 * 解析原始文件树内容，将其转换为节点树结构。
 *
 * @example
 *   parseFileTreeContent(`
 *   - src/
 *     - index.ts
 *   - **README.md** # docs
 *   `)
 *
 * @param content - The original text content of the file tree / 文件树的原始文本内容
 * @returns An array of file tree nodes / 文件树节点数组
 */
export const parseFileTreeContent = (content: string): FileTreeNode[] => {
  const root: FileTreeNode = {
    level: -1,
    children: [],
  } as unknown as FileTreeNode
  // The open nodes, with the indentation width that opened each of them.
  const stack: { node: FileTreeNode; indent: number }[] = [
    { node: root, indent: -1 },
  ]
  let baseIndent: number | undefined

  for (const line of content.trimEnd().split(/\r?\n/u)) {
    const match = LIST_ITEM_RE.exec(line)
    if (!match) continue

    const { indent = '', info = '' } = match.groups!
    const width = getIndentWidth(indent)

    // The raw content keeps the indentation of the surrounding Markdown, so
    // the first item decides where the tree starts. Every other item only
    // needs to be indented deeper than its parent, and an item that is
    // indented less than the first one is still a top-level item.
    baseIndent ??= width
    const currentIndent = Math.max(width - baseIndent, 0)

    while (stack.length > 1 && stack[stack.length - 1].indent >= currentIndent)
      stack.pop()

    const { node: parent } = stack[stack.length - 1]
    // The level is the nesting depth, so it stays contiguous however wide the
    // indentation is.
    const node: FileTreeNode = {
      level: parent.level + 1,
      children: [],
      ...parseFileTreeNodeInfo(info.trim()),
    }

    parent.children.push(node)
    stack.push({ node, indent: currentIndent })
  }

  return root.children
}
