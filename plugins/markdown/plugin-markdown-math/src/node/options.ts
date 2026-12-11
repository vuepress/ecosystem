import type { MarkdownItKatexOptions } from '@mdit/plugin-katex-slim'
import type { MarkdownItMathjaxOptions } from '@mdit/plugin-mathjax-slim'

/**
 * Options for KaTeX plugin
 *
 * KaTeX 插件选项
 */
export interface MarkdownKatexPluginOptions extends Omit<
  MarkdownItKatexOptions,
  'transformer'
> {
  /**
   * Type of the math renderer
   *
   * 数学渲染器的类型
   *
   * @default Automatically detected from the installed renderer / 根据已安装的渲染器自动检测
   */
  type?: 'katex'

  /**
   * Whether enable copy plugin
   *
   * 是否启用复制插件
   *
   * @default false
   */
  copy?: boolean

  /**
   * Whether enable mhchem plugin
   *
   * 是否启用 mhchem 插件
   *
   * @default false
   */
  mhchem?: boolean
}

/**
 * Options for MathJax plugin
 *
 * MathJax 插件选项
 */
export interface MarkdownMathjaxPluginOptions extends Omit<
  MarkdownItMathjaxOptions,
  'transformer'
> {
  /**
   * Type of the math renderer
   *
   * 数学渲染器的类型
   *
   * @default Automatically detected from the installed renderer / 根据已安装的渲染器自动检测
   */
  type?: 'mathjax'
}

/**
 * Options for Math plugin
 *
 * 数学插件选项
 */
export type MarkdownMathPluginOptions =
  | MarkdownKatexPluginOptions
  | MarkdownMathjaxPluginOptions
