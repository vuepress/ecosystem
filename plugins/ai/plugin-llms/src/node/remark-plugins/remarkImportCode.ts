import type {
  Code,
  Link,
  Paragraph,
  PhrasingContent,
  Root,
  RootContent,
} from 'mdast'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { visit } from 'unist-util-visit'
import type { ImportCodePluginOptions } from 'vuepress/markdown'
import { colors, fs, path } from 'vuepress/utils'

import { logger } from '../utils/logger.js'
import type { BlockReplacement } from './expandBlockContent.js'
import {
  applyBlockReplacements,
  expandParagraph,
} from './expandBlockContent.js'

interface ImportCodeInfo {
  importPath: string
  lineStart: number
  lineEnd?: number
  lang: string
  meta?: string
}

// regexp to match the import syntax
const SYNTAX_RE =
  /^@\[code(?:\{(?:(?:(?<lineStart>\d+)?-(?<lineEnd>\d+)?)|(?<lineSingle>\d+))\})?(?: (?<info>[^\]]+))?\]\((?<importPath>[^)]*)\)/u

const resolveImportCode = async (
  cwd: string,
  { importPath, lineStart, lineEnd, lang, meta }: ImportCodeInfo,
): Promise<Code> => {
  let importFilePath = importPath

  if (!path.isAbsolute(importPath)) importFilePath = path.join(cwd, importPath)

  // check file existence, and make sure the path is a regular file: an empty
  // import path or a directory would make `readFile` throw `EISDIR` and reject
  // the whole LLM generation.
  const fileStats = await fs.stat(importFilePath).catch(() => null)

  if (!fileStats?.isFile()) {
    logger.error(`Import file ${colors.magenta(importPath)} not found`)
    return { type: 'code', lang, meta, value: 'File Not Found' }
  }

  const fileContent = await fs.readFile(importFilePath, 'utf-8')

  return {
    type: 'code',
    lang,
    meta,
    value: fileContent
      .split('\n')
      .slice(lineStart ? lineStart - 1 : lineStart, lineEnd)
      .join('\n')
      .replace(/\n?$/u, '\n'),
  }
}

const parseLineNumber = (line: string | undefined): number | undefined =>
  line ? Math.trunc(Number(line)) : undefined

const SYNTAX_RE_GLOBAL = new RegExp(SYNTAX_RE.source, 'gmu')

const findMatches = (value: string): RegExpExecArray[] => [
  ...value.matchAll(SYNTAX_RE_GLOBAL),
]

const resolveCode = async (
  cwd: string,
  handleImportPath: (importPath: string) => string,
  matched: RegExpExecArray,
): Promise<Code> => {
  const groups = matched.groups ?? {}
  const lineSingle = parseLineNumber(groups.lineSingle)
  const importPath = handleImportPath(groups.importPath ?? '')
  const info = groups.info || path.extname(importPath).slice(1)
  const lang = /^(?<lang>[^ :[{]+)/u.exec(info)?.groups?.lang || ''

  const options: ImportCodeInfo = {
    lineStart: lineSingle ?? parseLineNumber(groups.lineStart) ?? 0,
    lineEnd: lineSingle ?? parseLineNumber(groups.lineEnd),
    importPath,
    lang: lang.toLowerCase(),
    meta: info.slice(lang.length).trim(),
  }

  return resolveImportCode(cwd, options)
}

const flattenLinkText = (node: Link): string | null => {
  let text = ''

  for (const child of node.children) {
    if (child.type !== 'text') return null
    text += child.value
  }

  return text
}

/**
 * Expand the import code directives of a text node into block nodes
 *
 * @param node - Node to expand
 * @param cwd - Directory of the page
 * @param handleImportPath - Function resolving import paths
 * @returns Code blocks replacing the text node, or `null` when it has no
 *   directive
 */
const expandImportCodeNode = async (
  node: PhrasingContent,
  cwd: string,
  handleImportPath: (importPath: string) => string,
): Promise<RootContent[] | null> => {
  if (node.type !== 'text') return null

  // An empty import path (`@[code]()`) is not a valid directive: keep it as
  // literal text instead of resolving the page directory.
  const matches = findMatches(node.value).filter(
    (matched) => matched.groups?.importPath,
  )
  if (matches.length === 0) return null

  const resolvedCodes = await Promise.all(
    matches.map((matched) => resolveCode(cwd, handleImportPath, matched)),
  )
  const blocks: RootContent[] = []
  let lastIndex = 0

  for (const [index, matched] of matches.entries()) {
    const before = node.value.slice(lastIndex, matched.index).trim()
    if (before) blocks.push(...fromMarkdown(before).children)

    blocks.push(resolvedCodes[index])
    lastIndex = matched.index + matched[0].length
  }

  const after = node.value.slice(lastIndex).trim()
  if (after) blocks.push(...fromMarkdown(after).children)

  return blocks
}

/**
 * Remark parses `@[code](path)` as a text node containing `@` followed by a
 * link node. Normalize those pairs back to a text directive, so the import
 * syntax is handled the same way as when it is not parsed as a link.
 *
 * @param paragraph - Paragraph to normalize in place
 */
const normalizeDirectiveLinks = (paragraph: Paragraph): void => {
  const { children } = paragraph

  for (let index = 0; index < children.length; index += 1) {
    const node = children[index]

    if (node?.type !== 'link') continue

    const previous = children[index - 1]

    // Only normalize a directive that starts a line. remark only parses the
    // syntax at the beginning of a line, and merging a mid-line `@` would
    // replace a valid link with escaped literal text.
    if (
      previous?.type !== 'text' ||
      (previous.value !== '@' && !previous.value.endsWith('\n@'))
    )
      continue

    const info = flattenLinkText(node)

    if (info == null || !info.startsWith('code')) continue

    const directive = `@[${info}](${node.url})`

    if (!SYNTAX_RE.test(directive)) continue

    previous.value = `${previous.value.slice(0, -1)}${directive}`
    children.splice(index, 1)
    index -= 1
  }
}

/**
 * Remark plugin to import the content of files as code blocks
 *
 * The directive can import a whole file, a line range, or a single line:
 *
 * - `@[code](filepath)`
 * - `@[code{lineStart-lineEnd}](filepath)`
 * - `@[code{line}](filepath)`
 *
 * An optional info string after the line range sets the language and the code
 * block meta, e.g. `@[code{3-10} ts:no-line-numbers](filepath)`.
 *
 * 用于将文件内容导入为代码块的 remark 插件
 *
 * 指令可以导入整个文件、行范围或单行：
 *
 * - `@[code](filepath)`
 * - `@[code{lineStart-lineEnd}](filepath)`
 * - `@[code{line}](filepath)`
 *
 * 行范围之后可选的 info 字符串用于设置语言和代码块属性。
 *
 * @example
 *   const plugin = remarkImportCode(process.cwd(), {
 *     handleImportPath: (importPath) => importPath.replace('@src', 'src'),
 *   })
 *
 * @param cwd - Current working directory to resolve import paths /
 *   用于解析导入路径的当前工作目录
 * @param options - Options for the import code plugin, including an optional
 *   `handleImportPath` function for alias resolution / 导入代码插件的选项，包含可选的
 *   `handleImportPath` 别名解析函数
 * @returns Unified plugin transforming import directives into code blocks /
 *   将导入指令转换为代码块的 Unified 插件
 */
export const remarkImportCode =
  (
    cwd: string,
    {
      handleImportPath = (importPath): string => importPath,
    }: ImportCodePluginOptions,
  ) =>
  () =>
  async (tree: Root): Promise<void> => {
    const replacements: BlockReplacement[] = []

    visit(tree, 'paragraph', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return

      normalizeDirectiveLinks(node)

      const containsImport = node.children.some(
        (child) => child.type === 'text' && findMatches(child.value).length > 0,
      )

      if (containsImport) replacements.push({ parent, index, nodes: [] })
    })

    await Promise.all(
      replacements.map(async (replacement) => {
        const node = replacement.parent.children[replacement.index]

        if (node?.type === 'paragraph') {
          replacement.nodes = await expandParagraph(node, (child) =>
            expandImportCodeNode(child, cwd, handleImportPath),
          )
        }
      }),
    )

    applyBlockReplacements(replacements)
  }
