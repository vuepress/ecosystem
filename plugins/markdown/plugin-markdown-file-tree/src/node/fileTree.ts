import type { PluginWithOptions } from '@mdit/helper'
import type { StateBlock, Token } from 'markdown-it'
import type { MarkdownEnv } from 'vuepress/markdown'

import { getFileIcon } from './fileIcons/index.js'
import type { FileIconOptions } from './fileIcons/types.js'
import { parseFileTreeContent } from './parseFileTreeContent.js'
import type { FileTreeNode } from './types.js'
import { escapeAttr } from './utils.js'

const MARKER = ':'
const MARKER_MIN_LEN = 3
const NAME = 'file-tree'
// A container name must be followed by whitespace or the end of the line, so
// that a longer name such as `file-tree-custom` is not treated as a file tree.
const NAME_RE = new RegExp(`^${NAME}(?=\\s|$)`, 'u')

type ClearMarkdownEnv = MarkdownEnv & {
  references?: unknown
}

const cleanMarkdownEnv = (env: ClearMarkdownEnv): ClearMarkdownEnv => ({
  filePath: env.filePath,
  filePathRelative: env.filePathRelative,
  base: env.base,
  references: env.references,
})

const defineFileTreeContainer = (
  state: StateBlock,
  startLine: number,
  endLine: number,
  silent: boolean,
): boolean => {
  const start = state.bMarks[startLine] + state.tShift[startLine]
  const max = state.eMarks[startLine]
  let pos = start

  // check marker
  if (state.src[pos] !== MARKER) return false

  // check marker length
  for (pos = start + 1; pos <= max; pos++) if (state.src[pos] !== MARKER) break

  if (pos - start < MARKER_MIN_LEN) return false

  const markup = state.src.slice(start, pos)
  const info = state.src.slice(pos, max).trim()

  // ::: file-tree
  // check info starts with the file-tree name
  if (!NAME_RE.test(info)) return false

  /* istanbul ignore if -- @preserve */
  if (silent) return true

  let line = startLine + 1
  let content = ''
  // collect container content until encounter the end marker
  while (line < endLine) {
    if (
      state.src.slice(state.bMarks[line], state.eMarks[line]).trim() === markup
    )
      break

    content += `${state.src.slice(state.bMarks[line], state.eMarks[line])}\n`
    line += 1
  }

  const nextLine = line < endLine ? line + 1 : endLine
  const token = state.push(`${NAME}_container`, '', 0)
  token.meta = { title: info.slice(NAME.length).trim() }
  token.content = content
  token.markup = `${markup} ${NAME}`
  token.map = [startLine, nextLine]

  state.line = nextLine

  return true
}

/**
 * Markdown file tree plugin
 *
 * This plugin is used to render a file tree, which is a directory structure
 * built from Markdown unordered lists, in VuePress.
 *
 * Markdown 文件树插件
 *
 * 该插件用于在 VuePress 中渲染文件树，即由 Markdown 无序列表构建的目录结构。
 *
 * @example
 *   import { fileTree } from '@vuepress/plugin-markdown-file-tree'
 *
 *   md.use(fileTree)
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 * @param options - Plugin options / 插件选项
 */
export const fileTree: PluginWithOptions<FileIconOptions> = (
  md,
  { icons = true } = {},
) => {
  md.block.ruler.before(
    'fence',
    `${NAME}_definition`,
    defineFileTreeContainer,
    { alt: ['paragraph', 'reference', 'blockquote', 'list'] },
  )

  const renderNodes = (nodes: FileTreeNode[], env: MarkdownEnv): string =>
    nodes
      .map(
        ({
          level,
          children,
          filename,
          comment,
          focus,
          expanded,
          type,
          diff,
        }) => {
          // 文件夹无子节点时补充省略号
          if (children.length === 0 && type === 'folder') {
            children.push({
              level: level + 1,
              children: [],
              filename: '…',
              type: 'file',
            } as unknown as FileTreeNode)
          }

          const nodeType = children.length > 0 ? 'folder' : type
          const indent = `\n${'  '.repeat(level + 1)}`
          const isEmptyFolder =
            nodeType === 'folder' &&
            children.filter(
              (child) => child.filename !== '…' && child.filename !== '...',
            ).length === 0

          // The icon is resolved from the name of the node, so that a file
          // tree carries the same icons as a code tree
          const icon = icons ? getFileIcon(filename, nodeType) : ''
          const iconRendered = icon ? ` icon="${escapeAttr(icon)}"` : ''
          const propsRendered = `type="${nodeType}" filename="${escapeAttr(filename)}" :level="${level}"${nodeType === 'folder' && expanded ? ' expanded' : ''}${focus ? ' focus' : ''}${diff ? ` diff="${diff}"` : ''}${isEmptyFolder ? ' empty' : ''}${iconRendered}`
          const commentRendered = comment
            ? `${indent}  <template #comment>${md.renderInline(comment, cleanMarkdownEnv(env))}</template>`
            : ''
          const childrenRendered =
            children.length > 0
              ? `${indent}  ${renderNodes(children, env).trimStart()}`
              : ''

          return `${indent}<VPFileTreeNode ${propsRendered}>${commentRendered}${childrenRendered}${indent}</VPFileTreeNode>`
        },
      )
      .join('')

  md.renderer.rules[`${NAME}_container`] = (
    tokens: Token[],
    idx: number,
    _options: unknown,
    env: MarkdownEnv = {},
  ): string => {
    const token = tokens[idx]
    const meta = token.meta as { title: string }
    const nodes = parseFileTreeContent(token.content)

    return `<VPFileTree${meta.title ? ` title="${escapeAttr(meta.title)}"` : ''}>${renderNodes(nodes, env)}</VPFileTree>`
  }
}
