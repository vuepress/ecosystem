import { entries } from '@vuepress/helper'

const escapeRegExp = (value: string): string =>
  value.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`)

/**
 * Create regex to match template variable in format `{key}`
 *
 * @example
 *   const regex = templateVariable('name')
 *   console.log(regex.test('Hello {name}')) // true
 *
 * @param key - Template variable name to match
 * @returns Case-insensitive regex that detects `{key}` occurrences
 */
const templateVariable = (key: string): RegExp =>
  new RegExp(`(\\n\\s*\\n)?\\{${key}\\}`, 'giu')

/**
 * Replace a template variable `{variable}` with the provided value
 *
 * The fallback value is used when the value is empty or `undefined`. The
 * placeholder is removed together with its leading blank line when neither is
 * available.
 *
 * 将模板变量 `{variable}` 替换为给定的值
 *
 * 当值为空或为 `undefined` 时会使用回退值。两者都不可用时，占位符会连同其前面的空行一起被移除。
 *
 * @example
 *   const template = 'Hello {name}!'
 *   const result = replaceTemplateVariable(template, 'name', 'Alice', 'User')
 *   console.log(result) // 'Hello Alice!'
 *
 * @param content - Template string containing placeholders / 包含占位符的模板字符串
 * @param variable - Template variable name to replace / 要替换的模板变量名
 * @param value - Value to replace the variable with / 用于替换变量的值
 * @param fallback - Optional fallback value used when `value` is empty /
 *   可选的回退值，在 `value` 为空时使用
 * @returns Template string with the variable replaced / 替换变量后的模板字符串
 */
export const replaceTemplateVariable = (
  content: string,
  variable: string,
  value: string | undefined,
  fallback?: string,
): string =>
  content.replace(templateVariable(variable), (_, prefix) => {
    const val = value?.length ? value : fallback?.length ? fallback : ''
    return val ? `${prefix ? '\n\n' : ''}${val}` : ''
  })

/**
 * Expand a template by replacing every variable with its value
 *
 * Variables are matched case-insensitively, and unknown variables are kept as
 * they are. A placeholder on its own line is removed together with its blank
 * line when its value is empty. Values are inserted as they are, so a
 * placeholder inside a value is not expanded again.
 *
 * 展开模板，将所有变量替换为其对应的值
 *
 * 变量的匹配不区分大小写，未知变量会保持原样。当值为空时，独占一行的占位符会连同其空行一起被移除。插入的值会原样保留，其中的占位符不会被再次展开。
 *
 * @example
 *   expandTemplate('# {title}\n\n{toc}', {
 *     title: 'Docs',
 *     toc: '- [Guide](/guide.md)',
 *   })
 *
 * @param template - Template string containing placeholders / 包含占位符的模板字符串
 * @param variables - Variable values keyed by their names / 以变量名为键的变量值
 * @returns Expanded template / 展开后的模板
 */
export const expandTemplate = (
  template: string,
  variables: Record<string, string | undefined>,
): string => {
  const templateVariables = entries(variables)

  if (templateVariables.length === 0) return template

  const values = new Map(
    templateVariables.map(([key, value]) => [key.toLowerCase(), value]),
  )
  const pattern = new RegExp(
    `(\\n\\s*\\n)?\\{(${templateVariables
      .map(([key]) => escapeRegExp(key))
      .join('|')})\\}`,
    'giu',
  )

  // Replace in a single pass, so placeholders inside the substituted values are
  // kept as is instead of being expanded again.
  return template.replaceAll(
    pattern,
    (_matched, prefix: string | undefined, key: string) => {
      const value = values.get(key.toLowerCase())
      const replaced = value?.length ? value : ''

      return replaced ? `${prefix ? '\n\n' : ''}${replaced}` : ''
    },
  )
}
