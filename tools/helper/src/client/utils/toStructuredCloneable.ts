import { toRaw } from 'vue'

type CloneValue = (value: unknown) => unknown

const hasBrand = (check: () => unknown): boolean => {
  try {
    check()
    return true
  } catch {
    return false
  }
}

const isMap = (value: object): value is Map<unknown, unknown> =>
  hasBrand(() => Map.prototype.has.call(value as Map<unknown, unknown>, null))

const isSet = (value: object): value is Set<unknown> =>
  hasBrand(() => Set.prototype.has.call(value as Set<unknown>, null))

const isDate = (value: object): boolean =>
  hasBrand(() => Date.prototype.getTime.call(value as Date))

const isRegExp = (value: object): boolean =>
  hasBrand(() =>
    Object.getOwnPropertyDescriptor(RegExp.prototype, 'source')?.get?.call(
      value,
    ),
  )

const isBlob = (value: object): boolean =>
  typeof Blob !== 'undefined' &&
  hasBrand(() =>
    Object.getOwnPropertyDescriptor(Blob.prototype, 'size')?.get?.call(value),
  )

const isArrayBuffer = (value: object): boolean =>
  hasBrand(() =>
    Object.getOwnPropertyDescriptor(
      ArrayBuffer.prototype,
      'byteLength',
    )?.get?.call(value),
  )

const isSharedArrayBuffer = (value: object): boolean =>
  typeof SharedArrayBuffer !== 'undefined' &&
  hasBrand(() =>
    Object.getOwnPropertyDescriptor(
      SharedArrayBuffer.prototype,
      'byteLength',
    )?.get?.call(value),
  )

// These built-ins are cloned by the structured clone algorithm from internal
// slots without reading nested values. Other objects, including class
// instances and Error, are copied by their enumerable own properties below
const isOpaqueBuiltin = (value: object): boolean =>
  ArrayBuffer.isView(value) ||
  isDate(value) ||
  isRegExp(value) ||
  isBlob(value) ||
  isArrayBuffer(value) ||
  isSharedArrayBuffer(value)

const cloneArray = (
  raw: unknown[],
  clone: CloneValue,
  seen: WeakMap<object, unknown>,
): unknown[] => {
  const copy: unknown[] = []

  seen.set(raw, copy)

  for (const item of raw) copy.push(clone(item))

  return copy
}

const cloneMap = (
  raw: Map<unknown, unknown>,
  clone: CloneValue,
  seen: WeakMap<object, unknown>,
): Map<unknown, unknown> => {
  const copy = new Map<unknown, unknown>()

  seen.set(raw, copy)

  for (const [key, item] of raw) {
    if (
      typeof key === 'function' ||
      typeof key === 'symbol' ||
      typeof item === 'function' ||
      typeof item === 'symbol'
    )
      continue

    copy.set(clone(key), clone(item))
  }

  return copy
}

const cloneSet = (
  raw: Set<unknown>,
  clone: CloneValue,
  seen: WeakMap<object, unknown>,
): Set<unknown> => {
  const copy = new Set<unknown>()

  seen.set(raw, copy)

  for (const item of raw) {
    if (typeof item === 'function' || typeof item === 'symbol') continue

    copy.add(clone(item))
  }

  return copy
}

const cloneObject = (
  raw: object,
  clone: CloneValue,
  seen: WeakMap<object, unknown>,
): Record<string, unknown> => {
  const copy: Record<string, unknown> = {}

  seen.set(raw, copy)

  for (const [key, item] of Object.entries(raw)) {
    if (typeof item === 'function' || typeof item === 'symbol') continue

    // Define the property directly so that a key named `__proto__` is copied
    // as own data instead of changing the prototype
    Object.defineProperty(copy, key, {
      value: clone(item),
      enumerable: true,
      configurable: true,
      writable: true,
    })
  }

  return copy
}

const cloneValue = (
  value: unknown,
  seen = new WeakMap<object, unknown>(),
): unknown => {
  if (value == null || typeof value !== 'object') {
    return typeof value === 'function' || typeof value === 'symbol'
      ? undefined
      : value
  }

  const raw = toRaw(value)
  const cached = seen.get(raw)

  if (cached !== undefined) return cached

  const clone: CloneValue = (item) => cloneValue(item, seen)

  if (Array.isArray(raw)) return cloneArray(raw, clone, seen)
  if (isMap(raw)) return cloneMap(raw, clone, seen)
  if (isSet(raw)) return cloneSet(raw, clone, seen)

  const prototype = Object.getPrototypeOf(raw) as object | null

  if (prototype === Object.prototype || prototype == null)
    return cloneObject(raw, clone, seen)

  if (isOpaqueBuiltin(raw)) return raw

  // Copy unknown objects, including class instances, from their enumerable
  // own properties so that tag spoofing can not bypass unwrapping
  return cloneObject(raw, clone, seen)
}

/**
 * Create a structured-cloneable copy of a value
 *
 * Vue reactive and readonly proxies are unwrapped recursively, and arrays,
 * `Map`s, `Set`s, and objects are copied into plain data that can be passed to
 * `structuredClone`, `postMessage`, or other structured clone APIs. Functions
 * and symbols are omitted, and shared or cyclic references are preserved.
 *
 * Supported built-ins (`Date`, `RegExp`, `ArrayBuffer`, `SharedArrayBuffer`,
 * `ArrayBuffer` views, and `Blob`/`File`) are passed through for the structured
 * clone algorithm. Other objects, including class instances, are copied as
 * plain objects from their enumerable own string-keyed properties.
 *
 * 创建可进行结构化克隆的值副本
 *
 * 该函数会递归解开 Vue 响应式与只读代理，并将数组、`Map`、`Set` 和对象复制为可传给
 * `structuredClone`、`postMessage` 或其他结构化克隆 API 的普通数据。函数和 symbol
 * 会被省略，共享引用和循环引用会被保留。
 *
 * 受支持的内建对象（`Date`、`RegExp`、`ArrayBuffer`、`SharedArrayBuffer`、 `ArrayBuffer` 视图和
 * `Blob`/`File`）会原样传递，由结构化克隆算法处理。其他对象（包括类实例） 会按其可枚举的自有字符串属性复制为普通对象。
 *
 * @example
 *   worker.postMessage(toStructuredCloneable(options))
 *
 * @param value - The value to convert / 要转换的值
 * @returns A structured-cloneable copy of the value / 可用于结构化克隆的值副本
 */
export const toStructuredCloneable = <T>(value: T): T => cloneValue(value) as T
