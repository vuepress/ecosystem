import type { PluginSimple } from '@mdit/helper'
import { encodeData } from '@vuepress/helper'
import type { RendererRule } from 'markdown-it'

const mermaidRenderer: RendererRule = (tokens, index) =>
  `<Mermaid code="${encodeData(tokens[index].content)}"></Mermaid>`

interface MermaidOptions {
  content: string
  diagram?: string
  title?: string
  indent?: boolean
}

/**
 * Get Mermaid content with proper formatting
 *
 * 获取格式化的 Mermaid 内容
 *
 * @param options - Mermaid options / Mermaid 选项
 * @returns Formatted Mermaid content / 格式化的 Mermaid 内容
 */
export const getMermaidContent = ({
  diagram = 'mermaid',
  content,
  title = '',
  indent = diagram !== 'mermaid',
}: MermaidOptions): string => {
  const match =
    /^\s*---(?:\r\n|\r|\n)(?<frontmatter>[^]*?)(?:\r\n|\r|\n)---(?:\r\n|\r|\n)+(?<body>[\s\S]*)/u.exec(
      content,
    )

  const { frontmatter: originalFrontmatter, body: rest } = match?.groups ?? {
    frontmatter: '',
    body: content,
  }

  const frontmatter = (
    !title || /^title:\s*(?:.*)/mu.test(originalFrontmatter)
      ? originalFrontmatter
      : // A JSON string is a valid YAML double-quoted scalar, so the title
        // cannot break the frontmatter with characters like `:` or `#`
        `title: ${JSON.stringify(title)}\n${originalFrontmatter}`
  ).trim()

  return `\
${
  frontmatter
    ? `\
---
${frontmatter}
---

`
    : ''
}\
${
  diagram === 'mermaid'
    ? ''
    : `\
${diagram}
`
}\
${
  indent
    ? rest
        .split('\n')
        .map((line) => (line ? `  ${line}` : ''))
        .join('\n')
    : rest
}\
`
}

const getMermaid = (options: MermaidOptions): string =>
  `<Mermaid code="${encodeData(getMermaidContent(options))}"${
    options.title ? ` title="${encodeData(options.title)}"` : ''
  }></Mermaid>`

const DIAGRAM_MAP: Record<string, [diagramName: string, indent?: boolean]> = {
  'block': ['', false],
  'class': ['classDiagram'],
  'c4c': ['C4Context'],
  'er': ['erDiagram'],
  'gantt': [''],
  'git-graph': ['gitGraph'],
  'journey': [''],
  'mindmap': [''],
  'kanban': [''],
  'packet': ['', false],
  'pie': [''],
  'quadrant': ['quadrantChart'],
  'requirement': ['requirementDiagram'],
  'sankey': ['', false],
  'sequence': ['sequenceDiagram'],
  'state': ['stateDiagram-v2'],
  'timeline': [''],

  // beta diagrams
  'agentflow': ['agentflow-beta'],
  'architecture': ['architecture-beta'],
  'ishikawa': ['ishikawa-beta'],
  'radar': ['radar-beta'],
  'treemap': ['treemap-beta', false],
  'treeview': ['treeView-beta'],
  'usecase': ['usecase-beta'],
  'venn': ['venn-beta', false],
  'wardley': ['wardley-beta', false],
  'xy': ['xychart', false],
}

/**
 * Mermaid markdown-it plugin
 *
 * Mermaid markdown-it 插件
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 */
export const mermaid: PluginSimple = (md) => {
  // Handle ```mermaid blocks
  const { fence } = md.renderer.rules

  md.renderer.rules.fence = (...args): string => {
    const [tokens, index] = args
    const { content, info } = tokens[index]

    const fenceInfo = info.trim()

    if (fenceInfo === 'mermaid') return getMermaid({ content, indent: false })

    const [name, ...rest] = fenceInfo.split(' ')

    if (name in DIAGRAM_MAP) {
      return getMermaid({
        diagram: DIAGRAM_MAP[name][0] || name,
        title: rest.join(' '),
        content,
        indent: DIAGRAM_MAP[name][1] ?? true,
      })
    }

    return fence(...args)
  }

  md.renderer.rules.mermaid = mermaidRenderer
}
