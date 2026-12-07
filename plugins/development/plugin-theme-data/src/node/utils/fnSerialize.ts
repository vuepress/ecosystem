/**
 * Prefix that marks a serialized function in the theme data
 *
 * 标记序列化后函数的主题数据前缀
 */
const FUNCTION_PLACEHOLDER_PREFIX = '_vp-fn_'

/**
 * Source code of the deserializer inlined into the generated theme data module
 *
 * The functions are emitted as plain code next to the deserializer, which only
 * looks them up by index. Therefore no `new Function` is needed, and strict CSP
 * without `unsafe-eval` keeps working.
 *
 * 内联进生成的「主题数据模块」的反序列化器源码
 *
 * 函数会以普通代码的形式与反序列化器一起输出，反序列化器只按下标查表还原。因此无需 `new Function`，禁止 `unsafe-eval` 的严格
 * CSP 也能正常工作。
 */
export const DESERIALIZE_FUNCTIONS = `function deserializeFunctions(value, fns) {
  if (Array.isArray(value))
    return value.map((item) => deserializeFunctions(item, fns))

  if (typeof value === 'object' && value !== null)
    return Object.keys(value).reduce((result, key) => {
      result[key] = deserializeFunctions(value[key], fns)
      return result
    }, {})

  if (typeof value === 'string') {
    const match = /^${FUNCTION_PLACEHOLDER_PREFIX}(\\d+)$/u.exec(value)

    if (match) return fns[+match[1]] ?? value
  }

  return value
}`

const WHITESPACE = /^\s$/u
const IDENTIFIER_START = /^(?:[$_]|\p{ID_Start})$/u
const IDENTIFIER_PART = /^(?:[$_\u200C\u200D]|\p{ID_Continue})$/u
const NUMBER_KEY_PART = /^[0-9a-zA-Z_.+-]$/u

interface MethodHead {
  isAsync: boolean
  isGenerator: boolean
  isNamedAsync: boolean
  paramsIndex: number
}

/*
 * Skip the whitespace and the comments at `start`, and return the index of the
 * first character after them
 *
 * Every step moves forward, and a block comment is located with a single
 * `indexOf`, so the whole scan is linear even on a malformed source that only
 * contains comments.
 */
const skipSpaceAndComments = (source: string, start: number): number => {
  let index = start

  while (index < source.length) {
    const char = source[index]

    if (WHITESPACE.test(char)) {
      index += 1
    } else if (char === '/' && source[index + 1] === '/') {
      const end = source.indexOf('\n', index + 2)

      index = end === -1 ? source.length : end + 1
    } else if (char === '/' && source[index + 1] === '*') {
      const end = source.indexOf('*/', index + 2)

      index = end === -1 ? source.length : end + 2
    } else {
      break
    }
  }

  return index
}

/*
 * Skip the string literal that starts with `quote` at `start`, and return the
 * index of the first character after it
 *
 * An unterminated string literal moves to the end of the source.
 */
const skipString = (source: string, start: number, quote: string): number => {
  let index = start + 1

  while (index < source.length) {
    const char = source[index]

    index += 1

    if (char === '\\') index += 1
    else if (char === quote) break
  }

  return index
}

/*
 * Read the identifier at `start`, and return the index after it, or `start`
 * when there is no identifier
 *
 * The Unicode identifier characters and the `\uXXXX` escapes are accepted. A
 * `\u{…}` escape is consumed up to its closing brace, and an unterminated one
 * is not treated as an identifier.
 */
const readIdentifier = (source: string, start: number): number => {
  let index = start
  let isFirst = true

  while (index < source.length) {
    if (source[index] === '\\' && source[index + 1] === 'u') {
      index += 2

      if (source[index] === '{') {
        const end = source.indexOf('}', index)

        if (end === -1) return start

        index = end + 1
      } else {
        index += 4
      }

      isFirst = false
      continue
    }

    const char = String.fromCodePoint(source.codePointAt(index) ?? 0)
    const isValid = (isFirst ? IDENTIFIER_START : IDENTIFIER_PART).test(char)

    if (!isValid) break

    isFirst = false
    index += char.length
  }

  return isFirst ? start : index
}

/*
 * Find the index after the bracket that matches the one at `start`, and return
 * `-1` when it is not closed
 *
 * The string literals and the comments are skipped, and the scan moves
 * forward, so it is linear.
 */
const findMatchingBracket = (source: string, start: number): number => {
  let depth = 0
  let index = start

  while (index < source.length) {
    const char = source[index]

    if (char === '[') {
      depth += 1
      index += 1
    } else if (char === ']') {
      depth -= 1
      index += 1

      if (depth === 0) return index
    } else if (char === '"' || char === "'" || char === '`') {
      index = skipString(source, index, char)
    } else if (
      char === '/' &&
      (source[index + 1] === '/' || source[index + 1] === '*')
    ) {
      index = skipSpaceAndComments(source, index)
    } else {
      index += 1
    }
  }

  return -1
}

/*
 * Check whether a numeric property key starts at `index`
 */
const isNumberKeyStart = (source: string, index: number): boolean =>
  (source[index] >= '0' && source[index] <= '9') ||
  (source[index] === '.' &&
    source[index + 1] >= '0' &&
    source[index + 1] <= '9')

/*
 * Read the numeric property key at `start`, and return the index after it
 */
const readNumberKey = (source: string, start: number): number => {
  let index = start

  while (index < source.length && NUMBER_KEY_PART.test(source[index]))
    index += 1

  return index
}

/*
 * Check whether an identifier part, including a `\u` escape, starts at `index`
 */
const isIdentifierPartAt = (source: string, index: number): boolean =>
  (source[index] === '\\' && source[index + 1] === 'u') ||
  IDENTIFIER_PART.test(String.fromCodePoint(source.codePointAt(index) ?? 0))

/*
 * Read the key of an object method shorthand at `start`, and return the index
 * after it, or `-1` when there is no key
 *
 * A key is an identifier, a string literal, a number or a computed expression.
 */
const readMethodKey = (source: string, start: number): number => {
  if (source[start] === '[') return findMatchingBracket(source, start)

  if (source[start] === '"' || source[start] === "'")
    return skipString(source, start, source[start])

  if (isNumberKeyStart(source, start)) return readNumberKey(source, start)

  return readIdentifier(source, start)
}

/*
 * Scan an object method shorthand head — the optional `async`, the optional
 * `get` / `set`, the optional `*`, the key, and the opening parenthesis — and
 * return its parts, or `null` when the source does not start with a method head
 *
 * The key is the only part that can be a string literal, a computed expression
 * or a number, so the scan is linear, and the parameters are not scanned at
 * all: a default value, a destructuring pattern or any other parameter is left
 * untouched.
 */
const parseMethodHead = (source: string): MethodHead | null => {
  let index = skipSpaceAndComments(source, 0)
  let isAsync = false
  let isGenerator = false

  if (source.startsWith('async', index)) {
    const afterAsync = skipSpaceAndComments(source, index + 5)

    // `async` is a name when the parameter list follows, or when it is the
    // beginning of a longer name; otherwise it is the modifier
    if (!isIdentifierPartAt(source, index + 5) && source[afterAsync] !== '(') {
      isAsync = true
      index = afterAsync
    }
  }

  for (const accessor of ['get', 'set']) {
    if (!source.startsWith(accessor, index)) continue

    const afterAccessor = skipSpaceAndComments(source, index + 3)

    // `get(` and `set(` are methods named `get` and `set`, while a longer name
    // is a plain method as well
    if (
      !isIdentifierPartAt(source, index + 3) &&
      source[afterAccessor] !== '('
    ) {
      index = afterAccessor
      break
    }
  }

  if (source[index] === '*') {
    isGenerator = true
    index = skipSpaceAndComments(source, index + 1)
  }

  const keyStart = index
  let keyEnd = readMethodKey(source, index)

  // an unreadable computed key is corrected by the fallback below
  if (keyEnd === -1) keyEnd = keyStart

  if (keyEnd === keyStart && source[keyStart] !== '[') return null

  index = skipSpaceAndComments(source, keyEnd)

  if (source[index] !== '(') {
    // the key of a computed name may contain a regular expression or a nested
    // template that the scan cannot read, and a source that starts with a
    // computed key is never an arrow function, so the first parenthesis is
    // still the best guess for the parameter list
    if (source[keyStart] !== '[') return null

    index = source.indexOf('(', keyStart)

    if (index === -1) return null
  }

  return {
    isAsync,
    isGenerator,
    // `async` that is not the modifier is the method name itself
    isNamedAsync: !isAsync && source.slice(keyStart, keyEnd) === 'async',
    paramsIndex: index,
  }
}

/*
 * `fn.toString()` of an object method shorthand returns `pattern(payload) { … }`,
 * which is not a valid expression, and the source is wrapped in parentheses
 * before it is emitted. Rewrite a source whose head is positively a method
 * shorthand — plain, `async`, generator, accessor, and the computed, quoted or
 * numeric keys — into a function expression, and leave every other source
 * untouched, so an arrow function is never broken by a head that the scan does
 * not fully understand.
 */
const toFunctionExpression = (source: string): string => {
  if (/^(?:async\s+)?function\b/u.test(source) || source.startsWith('class '))
    return source

  const head = parseMethodHead(source)

  if (!head) return source

  // `async (…) { … }` is a method named `async`, while `async (…) => …` is an
  // arrow function. Distinguishing them requires reading the parameter list,
  // which a character scan cannot do reliably when the parameters contain a
  // regular expression or a nested template. The arrow wins: a source starting
  // with `async` and containing an arrow token keeps its shorthand form.
  if (head.isNamedAsync && source.includes('=>')) return source

  return `${head.isAsync ? 'async ' : ''}function${
    head.isGenerator ? '*' : ''
  }${source.slice(head.paramsIndex)}`
}

/**
 * Replace the functions of a theme data object with placeholders, and collect
 * their source into `fns`
 *
 * A function is wrapped as an expression, so an object method shorthand — which
 * is not a valid expression on its own — is rewritten to a function expression.
 * A `Date` becomes an ISO string, which is what JSON would have produced. The
 * keys starting with an underscore are skipped, as they are reserved by the
 * clients.
 *
 * 把主题数据对象中的函数替换为占位符，并把它们的源码收集到 `fns` 中
 *
 * 函数会被包裹为表达式，因此本身不是合法表达式的对象方法简写会被改写为函数表达式。`Date` 会转换为 ISO 字符串，与 JSON
 * 的输出一致。以下划线开头的键会被跳过，它们被客户端保留使用。
 *
 * @param value - The value to serialize / 需要序列化的值
 * @param fns - The collected function sources / 收集到的函数源码
 * @returns The value with the functions replaced by placeholders / 函数被替换为占位符的值
 */
export const serializeFunctions = (value: unknown, fns: string[]): unknown => {
  if (Array.isArray(value))
    return value.map((item) => serializeFunctions(item, fns))

  // `JSON.stringify` calls `toJSON` on a `Date`, the object branch below would
  // drop it instead
  if (value instanceof Date) return value.toISOString()

  if (typeof value === 'object' && value != null) {
    return Object.keys(value).reduce<Record<string, unknown>>(
      (result, itemKey) => {
        // the keys with an underscore prefix are reserved
        if (itemKey[0] === '_') return result

        result[itemKey] = serializeFunctions(
          (value as Record<string, unknown>)[itemKey],
          fns,
        )

        return result
      },
      {},
    )
  }

  if (typeof value === 'function') {
    const source = toFunctionExpression(value.toString())

    return `${FUNCTION_PLACEHOLDER_PREFIX}${fns.push(`(${source})`) - 1}`
  }

  return value
}
