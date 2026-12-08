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
 * Replace template variable `{variable}` with provided value
 *
 * Falls back to fallback value if value is empty or undefined
 *
 * @example
 *   const template = 'Hello {name}!'
 *   const result = replaceTemplateVariable(template, 'name', 'Alice', 'User')
 *   console.log(result) // 'Hello Alice!'
 *
 * @param content - Template string containing placeholders
 * @param variable - Template variable name to replace
 * @param value - Value to replace the variable with
 * @param fallback - Optional fallback value if `value` is empty
 * @returns String with template variable replaced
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
 * Expand template string by replacing multiple variables with their values
 *
 * @param template - Template string containing placeholders
 * @param variables - Object mapping variable names to their values
 * @returns String with all template variables replaced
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
