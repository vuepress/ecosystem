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

const externalLinks: { link: string; text: string }[] = []

const normalizePath = (prefix: string, path = ''): string => {
  if (path.startsWith('/')) return path

  return `${ensureEndingSlash(prefix)}${path}`
}

const flattenSidebar = (
  items: (SidebarItemOptions | string)[],
  prefix: string,
): string[] => {
  const result: string[] = []
  items.forEach((item) => {
    if (typeof item === 'string') {
      result.push(normalizePath(prefix, item))
    } else {
      if (item.link) {
        if (isLinkHttp(item.link)) {
          externalLinks.push({ link: item.link, text: item.text ?? item.link })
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
          ...flattenSidebar(item.children, normalizePath(prefix, item.prefix)),
        )
      }
    }
  })
  return result
}

export const tocGetter = (llmPages: LLMPage[], llmState: LLMState): string => {
  let tableOfContent = ''
  const usagePages: LLMPage[] = []

  const generateTOCLink = (path: string): string => {
    if (isLinkHttp(path)) {
      const item = externalLinks.find((external) => external.link === path)!
      return `- [${item.text}](${item.link})\n`
    }
    const link = path.endsWith('/') ? `${path}index.html` : `${path}.html`
    const page = llmPages.find((item) => item.path === link)
    if (page) {
      usagePages.push(page)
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
  const unUsagePages = llmPages.filter((page) => !usagePages.includes(page))
  if (unUsagePages.length > 0) {
    tableOfContent += '### Others\n\n'
    tableOfContent += unUsagePages
      .map((page) => rawGenerateTOCLink(page, llmState))
      .join('')
  }

  return tableOfContent
}
