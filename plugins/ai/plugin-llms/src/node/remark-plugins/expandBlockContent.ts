import type { Parent, Paragraph, PhrasingContent, RootContent } from 'mdast'

export interface BlockReplacement {
  parent: Parent
  index: number
  nodes: RootContent[]
}

/**
 * Expand block directives found in the inline nodes of a paragraph, while
 * keeping the surrounding inline content
 *
 * Directives like `@include` and `@[code]` are line based, so a paragraph that
 * contains them has to become a sequence of block nodes: the content between
 * the directives stays a paragraph, and every directive becomes one or more
 * block nodes. This keeps siblings of a directive instead of dropping the whole
 * paragraph.
 *
 * @param paragraph - Paragraph containing the directives
 * @param expand - Expand a child into block nodes, or return `null` to keep it
 * @returns Block nodes replacing the paragraph
 */
export const expandParagraph = async (
  paragraph: Paragraph,
  expand: (node: PhrasingContent) => Promise<RootContent[] | null>,
): Promise<RootContent[]> => {
  const blocks: RootContent[] = []
  let inlineNodes: PhrasingContent[] = []

  const flushInlineNodes = (): void => {
    // Directives split a paragraph at line boundaries, so the surrounding
    // text often starts or ends with the line break that separated it from
    // the directive. Trim those edge spaces instead of serializing them as
    // character references (e.g. `&#xA;`).
    while (
      inlineNodes[0]?.type === 'text' &&
      inlineNodes[0].value.trim() === ''
    )
      inlineNodes.shift()

    let trailingNode = inlineNodes.at(-1)

    while (trailingNode?.type === 'text' && trailingNode.value.trim() === '') {
      inlineNodes.pop()
      trailingNode = inlineNodes.at(-1)
    }

    const [firstNode] = inlineNodes
    const lastNode = inlineNodes.at(-1)

    if (firstNode?.type === 'text')
      firstNode.value = firstNode.value.trimStart()

    if (lastNode?.type === 'text') lastNode.value = lastNode.value.trimEnd()

    if (inlineNodes.length > 0) {
      blocks.push({ type: 'paragraph', children: inlineNodes })
      inlineNodes = []
    }
  }

  const expandedChildren = await Promise.all(
    paragraph.children.map((child) => expand(child)),
  )

  for (const [index, child] of paragraph.children.entries()) {
    const expanded = expandedChildren[index]

    if (expanded) {
      flushInlineNodes()
      blocks.push(...expanded)
    } else {
      inlineNodes.push(child)
    }
  }

  flushInlineNodes()

  return blocks
}

/**
 * Apply block level replacements in reverse order, so earlier indices stay
 * valid while the tree is being modified
 *
 * @param replacements - Replacements collected in document order
 */
export const applyBlockReplacements = (
  replacements: BlockReplacement[],
): void => {
  for (const { parent, index, nodes } of [...replacements].reverse())
    parent.children.splice(index, 1, ...nodes)
}
