import type { Parent, Root } from 'mdast'
import type { Plugin } from 'unified'

const LLM_ONLY_NAME = 'llm-only'
const LLM_EXCLUDE_NAME = 'llm-exclude'

const isLlmDirective = (
  node: Parent['children'][number],
): node is Parent['children'][number] & {
  type: 'containerDirective' | 'textDirective'
  name: string
  children: Parent['children']
} =>
  (node.type === 'containerDirective' || node.type === 'textDirective') &&
  'name' in node &&
  (node.name === LLM_ONLY_NAME || node.name === LLM_EXCLUDE_NAME)

const transformChildren = (parent: Parent): void => {
  let index = 0

  while (index < parent.children.length) {
    const node = parent.children[index]

    if (!node) break

    if (isLlmDirective(node)) {
      if (node.name === LLM_EXCLUDE_NAME || node.children.length === 0)
        parent.children.splice(index, 1)
      else parent.children.splice(index, 1, ...node.children)

      // Revisit the same index: it now holds the next sibling or the first
      // child that has just been unwrapped.
      continue
    }

    if ('children' in node) transformChildren(node)

    index += 1
  }
}

/**
 * Remark plugin that applies the `llm-only` and `llm-exclude` directives
 *
 * The directives are parsed by `remark-directive`. `llm-only` is unwrapped so
 * its content is kept, while `llm-exclude` is removed together with its
 * content.
 *
 * @returns A remark plugin transforming LLM directives
 */
export const remarkLlmDirective: Plugin<[], Root> =
  () =>
  (tree: Root): void => {
    transformChildren(tree)
  }
