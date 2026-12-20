/**
 * Based on the sidebar configuration, generate the TOC for llmstxt.
 *
 * 根据 sidebar 配置，生成 llmstxt 的 TOC 。
 */

import type { LLMPage, LLMState } from '@vuepress/plugin-llms'
import { generateTOCLink as rawGenerateTOCLink } from '@vuepress/plugin-llms'
import type { SidebarItem } from '@vuepress/theme-default'
import { isLinkHttp } from 'vuepress/shared'

import { sidebarEn as sidebarConfig } from './sidebar/en.js'

const externalLinks: { link: string; text: string }[] = []

const flattenSidebar = (items: SidebarItem[]): string[] => {
  const result: string[] = []

  for (const item of items) {
    if (item.link) {
      if (isLinkHttp(item.link))
        externalLinks.push({ link: item.link, text: item.text ?? item.link })
      result.push(item.link)
    }

    if (item.items && item.items.length > 0)
      result.push(...flattenSidebar(item.items))
  }

  return result
}

const getSidebarItems = (key: string): SidebarItem[] => {
  const items = (sidebarConfig as Record<string, unknown>)[key]

  return Array.isArray(items) ? (items as SidebarItem[]) : []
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
    tableOfContent += flattenSidebar(getSidebarItems(key))
      .map((path) => generateTOCLink(path))
      .filter(Boolean)
      .join('')
    tableOfContent += '\n'
  }

  // Themes
  appendTOC('Themes', '/themes/')
  // Plugins
  getSidebarItems('/plugins/').forEach(({ text, link }) => {
    if (typeof text !== 'string' || typeof link !== 'string') return
    appendTOC(`${text} Plugins`, link)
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
