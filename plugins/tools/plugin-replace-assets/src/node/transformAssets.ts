import { MagicString } from 'magic-string'
import type { SourceMap } from 'magic-string'

import type { ReplacementRule } from './types.js'
import { normalizeUrl } from './utils.js'

const regexpCache = new Map<string, RegExp>()

/**
 * Check if url matches find
 *
 * @param find - The find pattern, can be a string or a RegExp /
 *   查找模式，可以是字符串或正则表达式
 * @param url - The URL to check / 要检查的 URL
 * @returns True if the URL matches the find pattern, false otherwise / 如果 URL
 *   匹配查找模式则返回 true，否则返回 false
 */
export const isMatchUrl = (find: RegExp | string, url: string): boolean => {
  if (typeof find === 'string') {
    // like regexp string, start with `^` or end with `$`
    if (find.startsWith('^') || find.endsWith('$')) {
      let re = regexpCache.get(find)
      if (!re) {
        re = new RegExp(find, 'u')
        regexpCache.set(find, re)
      }
      return re.test(url)
    }

    return url.endsWith(find) || url.startsWith(find)
  }

  // Only global and sticky regexes keep state in `lastIndex`
  if (!find.global && !find.sticky) return find.test(url)

  // `test` advances `lastIndex` on global and sticky regexes, which makes the
  // result depend on previous calls. Start from the beginning and restore the
  // original state afterwards.
  const { lastIndex } = find
  find.lastIndex = 0
  const isMatched = find.test(url)
  find.lastIndex = lastIndex

  return isMatched
}

/**
 * Remove the site base from a URL
 *
 * @param url - The URL to strip the base from
 * @param base - The site base
 * @returns The URL relative to the site root
 */
const removeBase = (url: string, base: string): string => {
  if (!base || !url.startsWith(base)) return url

  return `/${url.slice(base.length)}`
}

/**
 * Resolved urls, partitioned by the replacement rules reference so that
 * different rule sets never read each other's results.
 *
 * A rules array is treated as immutable once created, which holds for every
 * array returned by `normalizeRules`.
 */
const cache = new WeakMap<ReplacementRule[], Map<string, string | undefined>>()

const getRulesCache = (
  rules: ReplacementRule[],
): Map<string, string | undefined> => {
  let rulesCache = cache.get(rules)

  if (!rulesCache) {
    rulesCache = new Map()
    cache.set(rules, rulesCache)
  }

  return rulesCache
}

/**
 * Replace asset with rules
 *
 * @example
 *   replacementAssetWithRules(
 *     [{ find: '/foo/', replacement: 'https://example.com' }],
 *     '/foo/a.jpg',
 *   )
 *   // -> 'https://example.com/foo/a.jpg'
 *
 * @param rules - Replacement rules / 替换规则
 * @param url - The original asset URL / 原始资源 URL
 * @returns The replaced asset URL if matched, otherwise return undefined /
 *   如果匹配则返回替换后的资源 URL，否则返回 undefined
 */
export const replacementAssetWithRules = (
  rules: ReplacementRule[],
  url: string,
): string | undefined => {
  // the miss is cached as well: every candidate url of every transformed file
  // runs through the rules, and most candidates match none of them
  const rulesCache = getRulesCache(rules)

  if (rulesCache.has(url)) return rulesCache.get(url)

  for (const { find, replacement } of rules) {
    if (find && isMatchUrl(find, url)) {
      const replaced =
        typeof replacement === 'function'
          ? normalizeUrl(replacement(url))
          : normalizeUrl(url, replacement)

      /* istanbul ignore if -- @preserve */
      if (replaced) {
        rulesCache.set(url, replaced)
        return replaced
      }
    }
  }

  rulesCache.set(url, undefined)

  return undefined
}

const ESCAPED_DOUBLE_QUOTE = String.raw`\"`

/**
 * Replace assets in code with replacement rules
 *
 * 使用替换规则替换代码中的资源
 *
 * @param code - The source code / 源代码
 * @param pattern - The asset pattern to match / 匹配资源的正则表达式
 * @param options - The replacement rules and the base path / 替换规则与 base 路径
 * @param source - The name of the source file used in the source map / 用于
 *   source map 的源文件名
 * @returns The replaced code and its source map, or the original code when
 *   nothing is replaced / 替换后的代码及其 source map；没有发生替换时返回原代码
 */
export const transformAssets = (
  code: string,
  pattern: RegExp,
  { rules, base }: { rules: ReplacementRule[]; base: string },
  source?: string,
): string | { code: string; map: SourceMap } => {
  let str: MagicString | undefined
  let matched: RegExpExecArray | null

  pattern.lastIndex = 0
  while ((matched = pattern.exec(code))) {
    const assetUrl =
      matched[6] ||
      matched[5] ||
      matched[4] ||
      matched[3] ||
      matched[2] ||
      matched[1]
    const [rawMatch] = matched
    const [left, right] = rawMatch.startsWith("('")
      ? ["('", "')"]
      : rawMatch.startsWith('(')
        ? ['("', '")']
        : rawMatch.startsWith(ESCAPED_DOUBLE_QUOTE)
          ? [ESCAPED_DOUBLE_QUOTE, ESCAPED_DOUBLE_QUOTE]
          : rawMatch.startsWith("'")
            ? ["'", "'"]
            : ['"', '"']

    const start = matched.index
    const end = start + matched[0].length
    const resolved = replacementAssetWithRules(
      rules,
      removeBase(assetUrl, base),
    )
    if (resolved) {
      str ??= new MagicString(code)
      str.update(start, end, `${left}${resolved}${right}`)
    }
  }

  return str
    ? {
        code: str.toString(),
        map: str.generateMap({
          hires: true,
          source,
          includeContent: Boolean(source),
        }),
      }
    : code
}
