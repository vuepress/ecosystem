// fork from https://github.com/okineadev/vitepress-plugin-llms/blob/main/src/markdown/remark-plugins/remark-please.ts

import type { Html, Parent, Root, RootContent } from 'mdast'
import { fromMarkdown } from 'mdast-util-from-markdown'
import type { BuildVisitor } from 'unist-util-visit'
import { visit } from 'unist-util-visit'

import { fullTagRegex, tagRegex } from '../constants.js'

interface ReplaceFullTagNodeOptions {
  intent: 'remove' | 'unwrap'
  fullTagRegExp: RegExp
}

/**
 * Parse the content that surrounds removed tags back into markdown nodes
 *
 * @param residual - Content around the removed tags
 * @param parent - Parent of the html node
 * @returns Parsed nodes, or an empty array when nothing is left
 */
const parseResidual = (residual: string, parent: Parent): RootContent[] => {
  if (!residual.trim()) return []

  const parsed = fromMarkdown(residual)
  const [firstChild] = parsed.children

  if (parent.type === 'paragraph') {
    return firstChild?.type === 'paragraph'
      ? firstChild.children
      : [{ type: 'text', value: residual }]
  }

  return parsed.children
}

/**
 * Replace one html node containing complete tags with its parsed content
 *
 * @param node - HTML node containing complete tags
 * @param parent - Parent of the html node
 * @param index - Index of the html node in its parent
 * @param options - Whether to remove the tag content or unwrap it
 */
const replaceFullTagNode = (
  node: Html,
  parent: Parent,
  index: number,
  { intent, fullTagRegExp }: ReplaceFullTagNodeOptions,
): void => {
  const residual = node.value.replace(
    fullTagRegExp,
    (_matched, content: string) => (intent === 'remove' ? '' : content),
  )

  parent.children.splice(index, 1, ...parseResidual(residual, parent))
}

/**
 * Replace an html node with the content that surrounds its tag
 *
 * @param node - HTML node containing a stray tag
 * @param parent - Parent of the html node
 * @param index - Index of the html node in its parent
 * @param residual - Node content without the tag
 */
const replaceNodeResidual = (
  node: Html,
  parent: Parent,
  index: number,
  residual: string,
): void => {
  parent.children.splice(index, 1, ...parseResidual(residual, parent))
}

/**
 * Find the HTML node containing the closing tag of a separate tag pair
 *
 * @param parent - Parent of the opening tag node
 * @param startIndex - Index of the opening tag node
 * @param closeTagRegex - Regex matching the closing tag
 * @returns Closing node and its index, if found
 */
const findClosingNode = (
  parent: Parent,
  startIndex: number,
  closeTagRegex: RegExp,
): { index: number; node: Html } | null => {
  let closeIndex = startIndex + 1

  while (closeIndex < parent.children.length) {
    const closeNode = parent.children[closeIndex]

    if (closeNode?.type === 'html' && closeTagRegex.test(closeNode.value))
      return { index: closeIndex, node: closeNode }

    closeIndex += 1
  }

  return null
}

interface SeparateTagOptions {
  intent: 'remove' | 'unwrap'
  parent: Parent
  index: number
  closeIndex: number
  closeNode: Html
  openTagRegex: RegExp
  closeTagRegex: RegExp
  openMatch: RegExpMatchArray
  closeMatch: RegExpMatchArray
}

/**
 * Replace a pair of separate opening and closing tag nodes
 *
 * @param node - Opening tag node
 * @param options - Intent, parent, indices and tag matches
 */
const replaceSeparateTagNodes = (
  node: Html,
  {
    intent,
    parent,
    index,
    closeIndex,
    closeNode,
    openTagRegex,
    closeTagRegex,
    openMatch,
    closeMatch,
  }: SeparateTagOptions,
): void => {
  if (intent === 'remove') {
    // Keep only the content before the opening tag and after the closing tag,
    // the content between the tags is removed.
    const beforeOpeningTag = parseResidual(
      node.value.slice(0, openMatch.index),
      parent,
    )
    const afterClosingTag = parseResidual(
      closeNode.value.slice(closeMatch.index! + closeMatch[0].length),
      parent,
    )

    parent.children.splice(
      index,
      closeIndex - index + 1,
      ...beforeOpeningTag,
      ...afterClosingTag,
    )
    return
  }

  // Remove the tag nodes only, keeping the content around them and the nodes
  // between the tags.
  parent.children.splice(
    closeIndex,
    1,
    ...parseResidual(closeNode.value.replace(closeTagRegex, ''), parent),
  )
  parent.children.splice(
    index,
    1,
    ...parseResidual(node.value.replace(openTagRegex, ''), parent),
  )
}

/**
 * Strip a tag that has no counterpart, keeping its content
 *
 * @param node - HTML node containing a stray tag
 * @param parent - Parent of the html node
 * @param openTagRegex - Regex matching the opening tag
 * @param closeTagRegex - Regex matching the closing tag
 */
const stripLeftoverTag = (
  node: Html,
  parent: Parent,
  openTagRegex: RegExp,
  closeTagRegex: RegExp,
): void => {
  const residual = node.value
    .replace(openTagRegex, '')
    .replace(closeTagRegex, '')

  if (residual === node.value) return

  const index = parent.children.indexOf(node)

  if (index !== -1) replaceNodeResidual(node, parent, index, residual)
}

/**
 * Create a remark plugin that either removes or unwraps the specified HTML tags
 *
 * With the `remove` intent the tags and their content are dropped, while with
 * the `unwrap` intent only the tags are removed and the content is kept. A tag
 * without a counterpart is stripped, keeping the content it wraps.
 *
 * 创建用于移除或解包指定 HTML 标签的 remark 插件
 *
 * 使用 `remove` 时，标签及其内容都会被删除；使用 `unwrap` 时，只会移除标签并保留其内容。没有配对的标签会被去除，同时保留其包裹的内容。
 *
 * @example
 *   const plugin = remarkPlease('remove', 'llm-exclude')
 *
 * @param intent - Whether to `remove` the tag with its content, or `unwrap` it
 *   and keep the content / 是 `remove`（移除标签及其内容）， 还是 `unwrap`（移除标签并保留内容）
 * @param tag - HTML tag name to process (e.g. `div`) / 要处理的 HTML 标签名（如 `div`）
 * @returns A function usable as a remark plugin / 可作为 remark 插件使用的函数
 */
export const remarkPlease =
  (intent: 'remove' | 'unwrap', tag: string) =>
  () =>
  (tree: Root): Root => {
    const ourFullTagRegex = fullTagRegex(tag)
    const ourFullTagRegexGlobal = fullTagRegex(tag, 'gu')
    const openTagRegex = tagRegex(tag, 'open')
    const closeTagRegex = tagRegex(tag, 'closed')

    // First pass: collect all HTML nodes to process
    const nodesToProcess: NotUndefined<
      Parameters<BuildVisitor<Root, 'html'>>
    >[] = []
    visit(tree, 'html', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return
      nodesToProcess.push([node, index, parent])
    })

    // Second pass: process nodes in reverse order. Complete tags and pairs of
    // separate tags are handled first, so a leftover pass can strip the tags
    // that have no counterpart.
    for (const [node, , parent] of nodesToProcess.reverse()) {
      const index = parent.children.indexOf(node)

      if (index === -1) continue

      // Case 1: complete tags are contained in one HTML node
      if (ourFullTagRegex.test(node.value)) {
        replaceFullTagNode(node, parent, index, {
          intent,
          fullTagRegExp: ourFullTagRegexGlobal,
        })
        continue
      }

      const openMatch = node.value.match(openTagRegex)

      if (!openMatch) continue

      // Case 2: opening and closing tags are separate HTML nodes, which may
      // also absorb the content next to them
      const closingNode = findClosingNode(parent, index, closeTagRegex)

      if (!closingNode) continue

      replaceSeparateTagNodes(node, {
        intent,
        parent,
        index,
        closeIndex: closingNode.index,
        closeNode: closingNode.node,
        openTagRegex,
        closeTagRegex,
        openMatch,
        closeMatch: closingNode.node.value.match(closeTagRegex)!,
      })
    }

    // Third pass: strip tags that have no counterpart, keeping their content
    const leftoverNodes: [Html, Parent][] = []

    visit(tree, 'html', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return
      leftoverNodes.push([node, parent])
    })

    for (const [node, parent] of leftoverNodes.reverse())
      stripLeftoverTag(node, parent, openTagRegex, closeTagRegex)

    // Final pass: collect and remove empty paragraph nodes
    const paragraphsToRemove: { index: number; parent: Parent }[] = []

    visit(tree, 'paragraph', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return

      const [firstChild] = node.children
      const isEmpty =
        node.children.length === 0 ||
        (node.children.length === 1 &&
          firstChild?.type === 'text' &&
          firstChild.value.trim() === '')

      if (isEmpty) paragraphsToRemove.push({ index, parent })
    })

    // Remove empty paragraphs in reverse order to maintain correct indices
    for (const { index, parent } of paragraphsToRemove.reverse())
      parent.children.splice(index, 1)

    return tree
  }

type NotUndefined<T> = {
  [Key in keyof T]-?: Exclude<T[Key], undefined>
}
