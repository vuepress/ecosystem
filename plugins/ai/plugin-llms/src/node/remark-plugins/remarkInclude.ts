import type { MarkdownIncludePluginOptions } from '@vuepress/plugin-markdown-include'
import type { Html, PhrasingContent, Root, RootContent, Text } from 'mdast'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { SKIP, visit } from 'unist-util-visit'
import { fs, path } from 'vuepress/utils'

import { dedent } from '../utils/dedent.js'
import { logger } from '../utils/logger.js'
import type { BlockReplacement } from './expandBlockContent.js'
import {
  applyBlockReplacements,
  expandParagraph,
} from './expandBlockContent.js'

interface ImportFileLineInfo {
  filePath: string
  lineStart?: number
  lineEnd?: number
}

interface ImportFileRegionInfo {
  filePath: string
  region: string
}

type ImportFileInfo = ImportFileLineInfo | ImportFileRegionInfo

interface IncludeInfo {
  cwd: string | null
  resolvedPath?: boolean
}

const REGIONS_RE = [
  /^\/\/ ?#?(?<tag>(?:end)?region) (?<name>[\w*-]+)$/u, // javascript, typescript, java
  /^\/\* ?#(?<tag>(?:end)?region) (?<name>[\w*-]+) ?\*\/$/u, // css, less, scss
  /^#pragma (?<tag>(?:end)?region) (?<name>[\w*-]+)$/u, // C, C++
  /^<!-- #?(?<tag>(?:end)?region) (?<name>[\w*-]+) -->$/u, // HTML, markdown
  /^#(?<tag>(?:End )Region) (?<name>[\w*-]+)$/u, // Visual Basic
  /^::#(?<tag>(?:end)region) (?<name>[\w*-]+)$/u, // Bat
  /^# ?(?<tag>(?:end)?region) (?<name>[\w*-]+)$/u, // C#, PHP, Powershell, Python, perl & misc
]

type RemarkIncludeOptions = Required<
  Pick<
    MarkdownIncludePluginOptions,
    | 'deep'
    | 'resolveImagePath'
    | 'resolveLinkPath'
    | 'resolvePath'
    | 'useComment'
  >
>

// regexp to match the import syntax
const INCLUDE_COMMENT_RE =
  /^(?<indent> *)<!-{2,}\s*@include:\s*(?<filePath>[^<>|:"*?]+(?:\.[a-z0-9]+))(?:#(?<region>[\w-]+))?(?:\{(?<lineStart>\d+)?-(?<lineEnd>\d+)?\})?\s*-{2,}>\s*$/gmu
const INCLUDE_RE =
  /^(?<indent> *)@include:\s*(?<filePath>[^<>|:"*?]+(?:\.[a-z0-9]+))(?:#(?<region>[\w-]+))?(?:\{(?<lineStart>\d+)?-(?<lineEnd>\d+)?\})?\s*$/gmu

// single-match (non-global) variants used inside the remark visitor
const INCLUDE_COMMENT_RE_SINGLE = new RegExp(INCLUDE_COMMENT_RE.source, 'mu')
const INCLUDE_RE_SINGLE = new RegExp(INCLUDE_RE.source, 'mu')

const NEWLINE_RE = /\r\n?|\n/gu
const SYNTAX_PUSH_RE = /^<!-- #include-env-start: (?<dir>[^)]*?) -->$/u
const HTML_LINK_RE = /(?:href|src)="(?<url>.*?)"/u

const testLine = (
  line: string,
  regexp: RegExp,
  regionName: string,
  end = false,
): boolean => {
  const [full, tag, name] = regexp.exec(line.trim()) ?? []

  return Boolean(
    full &&
    tag &&
    name === regionName &&
    (end ? /^[Ee]nd ?[rR]egion$/u : /^[rR]egion$/u).test(tag),
  )
}

const findRegion = (
  lines: string[],
  regionName: string,
): { lineStart: number; lineEnd: number } | null => {
  let regexp: RegExp | null = null
  let lineStart = -1

  for (const [lineId, line] of lines.entries()) {
    if (regexp == null) {
      for (const reg of REGIONS_RE) {
        if (testLine(line, reg, regionName)) {
          lineStart = lineId + 1
          regexp = reg
          break
        }
      }
    } else if (testLine(line, regexp, regionName, true)) {
      return { lineStart, lineEnd: lineId }
    }
  }

  return null
}

/**
 * Resolve and read the content of an included file
 *
 * 解析并读取被包含文件的内容
 *
 * @example
 *   const content = await handleInclude(
 *     { filePath: '../snippets/demo.md', lineStart: 1, lineEnd: 10 },
 *     { cwd: process.cwd() },
 *   )
 *
 * @param info - Parsed include directive information / 解析后的包含指令信息
 * @param context - Include context with the base directory / 包含上下文，提供基准目录
 * @returns Included file content, or an error placeholder / 被包含文件的内容，或错误占位文本
 */
export const handleInclude = async (
  info: ImportFileInfo,
  { cwd, resolvedPath }: IncludeInfo,
): Promise<string> => {
  const { filePath } = info
  let realPath = filePath

  if (!path.isAbsolute(filePath)) {
    // if the importPath is relative path, we need to resolve it
    // according to the markdown filePath
    if (!cwd) {
      logger.error(`Error when resolving path: ${filePath}`)

      return '\nError when resolving path\n'
    }

    realPath = path.resolve(cwd, filePath)
  }

  // check file existence
  if (!(await fs.pathExists(realPath))) {
    logger.error(`${realPath} not found`)

    return '\nFile not found\n'
  }

  // read file content
  const fileContent = await fs.readFile(realPath, 'utf-8')

  const lines = fileContent.replaceAll(NEWLINE_RE, '\n').split('\n')
  let results: string[] = []

  // is region
  if ('region' in info) {
    const region = findRegion(lines, info.region)

    if (region) results = lines.slice(region.lineStart, region.lineEnd)
  }
  // is file
  else {
    const { lineStart, lineEnd } = info

    if (lineStart) {
      results = lines.slice(lineStart - 1, lineEnd)
    } else if (lines[0] === '---') {
      const endLineIndex = lines.findIndex(
        (line, index) => index !== 0 && line === '---',
      )

      results = lines.slice(Math.max(endLineIndex + 1, 1), lineEnd)
    } else {
      results = lines.slice(0, lineEnd)
    }
  }

  if (resolvedPath && realPath.endsWith('.md')) {
    const dirName = path.dirname(realPath)

    results.unshift(`<!-- #include-env-start: ${dirName} -->`)
    results.push('<!-- #include-env-end -->')
  }

  return dedent(results.join('\n').replace(/\n?$/u, '\n'))
}

const resolveInclude = async (
  cwd: string | null,
  [indent, includePath, region, lineStart, lineEnd]: string[],
  options: RemarkIncludeOptions,
): Promise<string> => {
  const actualPath = options.resolvePath(includePath, cwd)
  const resolvedPath = options.resolveImagePath || options.resolveLinkPath
  let content = await handleInclude(
    {
      filePath: actualPath,
      ...(region
        ? { region }
        : {
            ...(lineStart ? { lineStart: Number(lineStart) } : {}),
            ...(lineEnd ? { lineEnd: Number(lineEnd) } : {}),
          }),
    },
    { cwd, resolvedPath },
  )

  if (options.deep && actualPath.endsWith('.md')) {
    // oxlint-disable-next-line no-use-before-define
    content = await replaceInclude(content, options, {
      cwd: path.isAbsolute(actualPath)
        ? path.dirname(actualPath)
        : cwd
          ? path.resolve(cwd, path.dirname(actualPath))
          : null,
    })
  }

  return content
    .split('\n')
    .map((line) => indent + line)
    .join('\n')
}

const replaceInclude = async (
  content: string,
  options: RemarkIncludeOptions,
  { cwd }: IncludeInfo,
  regex: RegExp = options.useComment ? INCLUDE_COMMENT_RE : INCLUDE_RE,
): Promise<string> => {
  const matches = [...content.matchAll(regex)]

  const replacements = await Promise.all(
    matches.map(async (match) => ({
      index: match.index,
      length: match[0].length,
      result: await resolveInclude(cwd, match.slice(1), options),
    })),
  )

  let result = ''
  let lastIndex = 0
  for (const { index, length, result: replacement } of replacements) {
    result += content.slice(lastIndex, index)
    result += replacement
    lastIndex = index + length
  }

  result += content.slice(lastIndex)

  return result
}

const convertLink = (
  filepath: string,
  cwd: string,
  currentDir: string,
): string => {
  if (!filepath.startsWith('.')) return filepath

  const relativePath = path
    .relative(cwd, path.resolve(currentDir, filepath))
    .split(path.sep)
    .join('/')

  if (!relativePath) return filepath

  // Keep the `./` prefix so links in the same directory stay explicit.
  return filepath.startsWith('./') && !relativePath.startsWith('.')
    ? `./${relativePath}`
    : relativePath
}

const resolveLink = (
  tree: Root,
  cwd: string,
  resolveLinkPath: boolean,
  resolveImagePath: boolean,
): void => {
  const stack: string[] = []

  visit(tree, (node, index, parent) => {
    if (!parent || typeof index !== 'number') return

    if (node.type === 'html') {
      // include env start
      if (node.value.startsWith('<!-- #include-env-start: ')) {
        const matched = SYNTAX_PUSH_RE.exec(node.value)
        if (matched) stack.push(matched[1])
        node.value = ''
      }
      // include env end
      if (node.value === '<!-- #include-env-end -->') {
        stack.pop()
        node.value = ''
      }
    }

    const currentDir = stack[stack.length - 1]

    if (!currentDir) return

    if (resolveLinkPath) {
      // markdown syntax: [link](path)
      if (node.type === 'link')
        node.url = convertLink(node.url, cwd, currentDir)

      // html tag: <a href="path">
      if (node.type === 'html' && node.value.startsWith('<a ')) {
        node.value = node.value.replace(HTML_LINK_RE, (matched, link: string) =>
          matched.replace(link, () => convertLink(link, cwd, currentDir)),
        )
      }
    }

    if (resolveImagePath) {
      // markdown syntax: ![alt](path)
      if (node.type === 'image')
        node.url = convertLink(node.url, cwd, currentDir)

      // html tag: <img src="path">
      if (node.type === 'html' && node.value.startsWith('<img ')) {
        node.value = node.value.replace(HTML_LINK_RE, (matched, link: string) =>
          matched.replace(link, () => convertLink(link, cwd, currentDir)),
        )
      }
    }
  })
}

/**
 * Check whether a node contains an include directive
 *
 * @param node - Node to check
 * @param useComment - Whether the comment syntax is enabled
 * @returns Whether the node contains an include directive
 */
const isIncludeNode = (
  node: RootContent | PhrasingContent,
  useComment: boolean,
): node is Html | Text => {
  if (node.type === 'html')
    return useComment && INCLUDE_COMMENT_RE_SINGLE.test(node.value)

  if (node.type === 'text') return INCLUDE_RE_SINGLE.test(node.value)

  return false
}

/**
 * Expand a node containing include directives into block nodes
 *
 * @param node - Node to expand
 * @param cwd - Directory of the page
 * @param options - Include plugin options
 * @returns Block nodes replacing the node, or `null` when it is not an include
 */
const expandIncludeNode = async (
  node: RootContent | PhrasingContent,
  cwd: string,
  options: RemarkIncludeOptions,
): Promise<RootContent[] | null> => {
  if (!isIncludeNode(node, options.useComment)) return null

  // HTML comments use the comment syntax while plain text directives use the
  // non-comment syntax, independently of `useComment`.
  const regex = node.type === 'html' ? INCLUDE_COMMENT_RE : INCLUDE_RE
  const content = await replaceInclude(node.value, options, { cwd }, regex)
  const subTree = fromMarkdown(content)

  if (options.resolveLinkPath || options.resolveImagePath)
    resolveLink(subTree, cwd, options.resolveLinkPath, options.resolveImagePath)

  return subTree.children
}

/**
 * Remark plugin to include the content of other files, based on
 * markdown-it-include
 *
 * Both the directive syntax `@include: path/to/file.md` and the comment syntax
 * `<!-- @include: path/to/file.md -->` are supported. The included content can
 * be limited by a `#region` name or a `{lineStart-lineEnd}` range. Relative
 * paths are resolved from `cwd`, and the `resolvePath`, `deep`, `useComment`,
 * `resolveLinkPath` and `resolveImagePath` options follow
 * `@vuepress/plugin-markdown-include`.
 *
 * 用于包含其他文件内容的 remark 插件，基于 markdown-it-include 实现
 *
 * 同时支持 `@include: path/to/file.md` 指令语法和 HTML 注释语法，并可通过 `#region` 名称或
 * `{lineStart-lineEnd}` 行范围限制包含的内容。相对路径从 `cwd`
 * 解析，`resolvePath`、`deep`、`useComment`、`resolveLinkPath` 和 `resolveImagePath`
 * 选项的行为与 `@vuepress/plugin-markdown-include` 一致。
 *
 * @example
 *   const plugin = remarkInclude(process.cwd(), options)
 *   // In the markdown source, include a file or a region of it:
 *   // <!-- @include: path/to/file.md -->
 *   // <!-- @include: path/to/file.md#regionName -->
 *
 * @param cwd - Current working directory used to resolve relative paths /
 *   用于解析相对路径的当前工作目录
 * @param options - Options of the plugin / 插件配置项
 * @returns A remark plugin / remark 插件
 */
export const remarkInclude =
  (cwd: string, options: RemarkIncludeOptions) =>
  () =>
  async (tree: Root): Promise<void> => {
    const replacements: BlockReplacement[] = []

    // Collect every replacement in a single pre-order traversal, so the array
    // is in document order and the reverse splicing stays index-safe.
    visit(tree, (node, index, parent) => {
      if (!parent || typeof index !== 'number') return null

      if (
        node.type === 'paragraph' &&
        node.children.some((child) => isIncludeNode(child, options.useComment))
      ) {
        replacements.push({ parent, index, nodes: [] })
        return SKIP
      }

      // Block level HTML comments, e.g. an include comment on its own line.
      if (
        node.type === 'html' &&
        parent.type !== 'paragraph' &&
        isIncludeNode(node, options.useComment)
      )
        replacements.push({ parent, index, nodes: [] })

      return null
    })

    await Promise.all(
      replacements.map(async (replacement) => {
        const node = replacement.parent.children[replacement.index]

        if (node?.type === 'paragraph') {
          replacement.nodes = await expandParagraph(node, (child) =>
            expandIncludeNode(child, cwd, options),
          )
        } else if (node) {
          replacement.nodes =
            (await expandIncludeNode(node, cwd, options)) ?? []
        }
      }),
    )

    applyBlockReplacements(replacements)
  }
