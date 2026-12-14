import { escapeHtmlAttribute } from '@vuepress/helper'

import { nanoid } from '../../utils.js'

const MUSTACHE_REG = /\{\{[^]*?\}\}/gu

type MustacheStore = Map<string, string>

/**
 * Replace mustache with unique markers
 *
 * @param content - Original code content
 * @param store - Mustache store
 * @returns Content with mustache replaced by unique markers
 */
const removeMustache = (content: string, store: MustacheStore): string =>
  content.replaceAll(MUSTACHE_REG, (match) => {
    let marker = store.get(match)

    if (!marker) {
      marker = nanoid()
      store.set(match, marker)
    }

    return marker
  })

/**
 * Replace mustache back from unique markers
 *
 * The restored mustache is escaped, as the highlighted content is inserted into
 * the page as raw HTML.
 *
 * @param content - Content with unique markers
 * @param store - Mustache store
 * @returns Content with unique markers replaced by original mustache
 */
const restoreMustache = (content: string, store: MustacheStore): string => {
  let result = content

  store.forEach((marker, match) => {
    result = result.replaceAll(marker, escapeHtmlAttribute(match))
  })

  return result
}

/**
 * Handle mustache in code blocks
 *
 * Mustache in code blocks is replaced with unique markers before highlighting,
 * and restored after highlighting. This keeps the whole mustache in a single
 * text node, so that Vue can still interpolate it, and prevents mustache from
 * being highlighted as code. The restored mustache is escaped to avoid
 * injecting markup into the code block.
 *
 * 代码块中的 mustache 会在高亮前替换为唯一标记，并在高亮后还原。这样可以保证 mustache 处于同一个文本节点中，Vue
 * 仍然可以对其进行插值，同时避免 mustache 被当作代码高亮。还原后的 mustache 会被转义，避免向代码块注入标记。
 *
 * @param content - Content of code block
 * @param highlight - Function to highlight content
 * @returns Highlighted content with mustache handled
 */
export const handleMustache = (
  content: string,
  highlight: (str: string) => string,
): string => {
  const store = new Map<string, string>()

  return restoreMustache(
    highlight(removeMustache(content, store).trimEnd()),
    store,
  )
}
