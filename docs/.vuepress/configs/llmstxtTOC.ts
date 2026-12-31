/**
 * Based on the sidebar configuration, generate the TOC for llmstxt.
 *
 * 根据 sidebar 配置，生成 llmstxt 的 TOC 。
 */

// The sidebar config of the docs site is written in the classic syntax, which
// the default theme normalizes at build time. The raw config is read here, so
// only the classic `children` / `prefix` fields are handled.
// oxlint-disable typescript/no-deprecated
import type { LLMPage, LLMState } from '@vuepress/plugin-llms'
import { generateTOCLink as rawGenerateTOCLink } from '@vuepress/plugin-llms'
import type { SidebarItemOptions } from '@vuepress/theme-default'
import { ensureEndingSlash, isLinkHttp } from 'vuepress/shared'

import { sidebarEn as sidebarConfig } from './sidebar/en.js'

const normalizePath = (prefix: string, path = ''): string => {
  if (path.startsWith('/')) return path

  return `${ensureEndingSlash(prefix)}${path}`
}

const flattenSidebar = (
  items: (SidebarItemOptions | string)[],
  prefix: string,
  externalLinks: Map<string, string>,
): string[] => {
  const result: string[] = []
  items.forEach((item) => {
    if (typeof item === 'string') {
      result.push(normalizePath(prefix, item))
    } else {
      if (item.link) {
        if (isLinkHttp(item.link)) {
          externalLinks.set(item.link, item.text ?? item.link)
          result.push(item.link)
        } else {
          result.push(normalizePath(prefix, item.link))
        }
      }
      if (
        item.children &&
        item.children !== 'structure' &&
        item.children.length > 0
      ) {
        result.push(
          ...flattenSidebar(
            item.children,
            normalizePath(prefix, item.prefix),
            externalLinks,
          ),
        )
      }
    }
  })
  return result
}

export const tocGetter = (llmPages: LLMPage[], llmState: LLMState): string => {
  let tableOfContent = ''
  const usagePages = new Set<LLMPage>()
  const externalLinks = new Map<string, string>()

  const generateTOCLink = (path: string): string => {
    if (isLinkHttp(path)) {
      const text = externalLinks.get(path) ?? path
      return `- [${text}](${path})\n`
    }
    // `README.md` pages are routed with a trailing slash, other pages with
    // `.html`.
    const link = path.endsWith('/') ? path : `${path}.html`
    const page = llmPages.find((item) => item.path === link)
    if (page && !usagePages.has(page)) {
      usagePages.add(page)
      return rawGenerateTOCLink(page, llmState)
    }
    return ''
  }

  const appendTOC = (title: string, key: string): void => {
    tableOfContent += `### ${title}\n\n`
    tableOfContent += flattenSidebar(
      (sidebarConfig as Record<string, unknown[]>)[key] as (
        | SidebarItemOptions
        | string
      )[],
      key,
      externalLinks,
    )
      .map((path) => generateTOCLink(path))
      .filter(Boolean)
      .join('')
    tableOfContent += '\n'
  }

  // Themes
  appendTOC('Themes', '/themes/')
  // Plugins
  ;(
    (sidebarConfig as Record<string, unknown[]>)[
      '/plugins/'
    ] as SidebarItemOptions[]
  ).forEach(({ text, link }) => {
    if (typeof text !== 'string' || typeof link !== 'string') return
    appendTOC(`${text} Plugins`, `/plugins/${link}`)
  })
  // Tools
  appendTOC('Tools', '/tools/')
  // Others
  const unUsagePages = llmPages.filter((page) => !usagePages.has(page))
  if (unUsagePages.length > 0) {
    tableOfContent += '### Others\n\n'
    tableOfContent += unUsagePages
      .map((page) => rawGenerateTOCLink(page, llmState))
      .join('')
  }

  return tableOfContent
}
