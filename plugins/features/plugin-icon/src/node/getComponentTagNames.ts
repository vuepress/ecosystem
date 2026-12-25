/**
 * Get the tag names of a component
 *
 * 获取组件的标签名
 *
 * The tag names are lowercased when the content is parsed as HTML, and the
 * kebab-case form is resolved by Vue as well.
 *
 * 内容按 HTML 解析时标签名会转为小写，且 Vue 也能解析短横线形式。
 *
 * @param component - Name of the component / 组件名称
 * @returns Tag names of the component / 组件的标签名
 */
export const getComponentTagNames = (component: string): Set<string> =>
  new Set([
    component.toLowerCase(),
    component
      .replaceAll(/\p{Lu}/gu, (char) => `-${char.toLowerCase()}`)
      .replace(/^-/u, ''),
  ])
