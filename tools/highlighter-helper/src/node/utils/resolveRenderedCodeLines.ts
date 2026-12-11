/**
 * Resolve the lines of the code rendered by the fence renderer.
 *
 * A custom fence renderer is allowed to render the code element with any
 * attribute order and any extra attribute, so the code element is located by
 * its tag name instead of by a fixed attribute prefix. When the renderer does
 * not render a code element at all, the raw code content is used as fallback.
 *
 * 解析 fence 渲染器渲染出的代码行。
 *
 * 自定义 fence 渲染器可以输出任意属性顺序与额外属性的 code 元素，因此按标签名定位 code 元素，
 * 而不是按固定的属性前缀定位。当渲染器完全不输出 code 元素时，回退到原始代码内容。
 *
 * @example
 *   import { resolveRenderedCodeLines } from '@vuepress/highlighter-helper'
 *
 *   resolveRenderedCodeLines(
 *     '<pre><code class="language-ts">const a = 1</code></pre>',
 *     'const a = 1',
 *     false,
 *   )
 *   // ['const a = 1']
 *
 * @param rawCode - The rendered code block HTML / 渲染后的代码块 HTML
 * @param rawContent - The raw code content of the fence token / fence token
 *   中的原始代码内容
 * @param removeLastLine - Whether to remove the last line / 是否移除最后一行
 * @returns The lines of the code / 代码的行
 */
export const resolveRenderedCodeLines = (
  rawCode: string,
  rawContent: string,
  removeLastLine: boolean,
): string[] => {
  const codeTagStart = rawCode.indexOf('<code')
  const codeTagEnd =
    codeTagStart === -1 ? -1 : rawCode.indexOf('>', codeTagStart)
  const codeTagClose =
    codeTagEnd === -1 ? -1 : rawCode.indexOf('</code>', codeTagEnd)
  const renderedContent =
    codeTagStart === -1 || codeTagEnd === -1 || codeTagClose === -1
      ? rawContent
      : rawCode.slice(codeTagEnd + 1, codeTagClose)

  const lines = renderedContent.split('\n')

  if (removeLastLine) lines.pop()

  return lines
}
