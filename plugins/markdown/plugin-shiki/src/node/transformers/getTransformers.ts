import {
  transformerMetaWordHighlight,
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationFocus,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
  transformerRemoveComments,
  transformerRenderWhitespace,
} from '@shikijs/transformers'
import type { WhitespacePosition } from '@vuepress/highlighter-helper'
import { resolveWhitespacePosition } from '@vuepress/highlighter-helper'
import type { ShikiTransformer } from 'shiki'

import type { ShikiPluginOptions } from '../options.js'
import type { ShikiHighlightOptions } from '../types.js'
import {
  addClassTransformer,
  cleanupTransformer,
  emptyLineTransformer,
  removeEscapeTransformer,
} from './vuepressTransformers.js'

export const getTransformers = (
  options: ShikiHighlightOptions & Pick<ShikiPluginOptions, 'twoslash'>,
): ShikiTransformer[] => {
  const transformers: ShikiTransformer[] = []

  if (options.notationDiff) transformers.push(transformerNotationDiff())

  if (options.notationFocus) {
    transformers.push(
      transformerNotationFocus({
        classActiveLine: 'has-focus',
        classActivePre: 'has-focused-lines',
      }),
    )
  }

  if (options.notationHighlight)
    transformers.push(transformerNotationHighlight())

  if (options.notationErrorLevel)
    transformers.push(transformerNotationErrorLevel())

  if (options.notationWordHighlight) {
    transformers.push(
      transformerNotationWordHighlight(),
      transformerMetaWordHighlight(),
    )
  }

  if (options.removeComments) transformers.push(transformerRemoveComments())

  transformers.push(
    addClassTransformer,
    cleanupTransformer,
    removeEscapeTransformer,
    emptyLineTransformer,
  )

  return transformers
}

export const whitespaceTransformer = (
  meta: string,
  globalOption: WhitespacePosition | true = true,
): ShikiTransformer[] => {
  const position = resolveWhitespacePosition(meta, globalOption)

  return position ? [transformerRenderWhitespace({ position })] : []
}
