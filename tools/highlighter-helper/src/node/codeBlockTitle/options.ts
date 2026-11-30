/**
 * Code block title render function
 *
 * The title is raw text taken from the fence info, so escape it before
 * interpolating it into markup.
 *
 * 代码块标题渲染函数
 *
 * 标题是取自代码围栏信息串的原始文本，插入标记前请先转义。
 *
 * @param title - The title to render, as raw unescaped text / 要渲染的标题，为未经转义的原始文本
 * @param code - The code block HTML / 代码块 HTML
 * @returns The rendered HTML / 渲染后的 HTML
 */
export type CodeBlockTitleRender = (title: string, code: string) => string

/**
 * Options for markdown-it code block title plugin
 *
 * Markdown-it 代码块标题插件选项
 */
export interface MarkdownItCodeBlockTitleOptions {
  /**
   * Whether to render the title of the code block
   *
   * - If `true`, enable the title render of the code block
   * - If `false`, disable the title render of the code block
   * - If `Function`, custom title render
   *
   * 是否渲染代码块的标题\
   *
   * - 如果是 `true`，启用代码块标题渲染
   * - 如果是 `false`，禁用代码块标题渲染
   * - 如果是 `Function`，自定义标题渲染
   *
   * @default true
   */
  codeBlockTitle?: CodeBlockTitleRender | boolean
}
