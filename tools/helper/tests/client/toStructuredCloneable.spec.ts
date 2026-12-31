import { describe, expect, it } from 'vitest'
import { reactive, readonly } from 'vue'

import { toStructuredCloneable } from '../../src/client/utils/toStructuredCloneable.js'

describe(toStructuredCloneable, () => {
  it('should return primitives and omit functions and symbols', () => {
    const callback = (): void => {}
    const symbol = Symbol('value')

    expect(toStructuredCloneable(null)).toBeNull()
    expect(toStructuredCloneable(undefined)).toBeUndefined()
    expect(toStructuredCloneable('value')).toBe('value')
    expect(toStructuredCloneable(1)).toBe(1)
    expect(toStructuredCloneable(1n)).toBe(1n)
    expect(toStructuredCloneable(true)).toBe(true)
    expect(toStructuredCloneable(callback)).toBeUndefined()
    expect(toStructuredCloneable(symbol)).toBeUndefined()
  })

  it('should clone reactive containers into structured-cloneable data', () => {
    const nested = reactive({ count: 1 })
    const options = readonly({
      nested,
      list: [nested, (): void => {}, Symbol('item')] as unknown[],
      map: new Map<unknown, unknown>([
        ['nested', nested],
        [(): void => {}, 'function key'],
        [Symbol('key'), 'symbol key'],
        ['function value', (): void => {}],
        ['symbol value', Symbol('value')],
      ]),
      set: new Set<unknown>([nested, (): void => {}, Symbol('item')]),
    })
    const cloned = toStructuredCloneable(options)

    expect(cloned).toStrictEqual({
      nested: { count: 1 },
      list: [{ count: 1 }, undefined, undefined],
      map: new Map<unknown, unknown>([['nested', { count: 1 }]]),
      set: new Set<unknown>([{ count: 1 }]),
    })
    expect(cloned).not.toBe(options)
    expect(cloned.nested).not.toBe(nested)
    expect(options.list).toHaveLength(3)
    expect(options.map.size).toBe(5)
    expect(options.set.size).toBe(3)
    expect(() => structuredClone(cloned)).not.toThrow()
  })

  it('should clone reactive Map and Set roots', () => {
    const reactiveMap = reactive(
      new Map<string, unknown>([
        ['nested', reactive({ count: 1 })],
        ['callback', (): void => {}],
      ]),
    )
    const readonlySet = readonly(
      new Set<unknown>([reactive({ count: 2 }), (): void => {}]),
    )

    expect(toStructuredCloneable(reactiveMap)).toStrictEqual(
      new Map<string, unknown>([['nested', { count: 1 }]]),
    )
    expect(toStructuredCloneable(readonlySet)).toStrictEqual(
      new Set<unknown>([{ count: 2 }]),
    )
    expect(reactiveMap.size).toBe(2)
    expect(readonlySet.size).toBe(2)
  })

  it('should copy enumerable own string properties and ignore others', () => {
    const symbolKey = Symbol('ignored')
    const source = {
      keep: 1,
      empty: undefined,
      callback: (): void => {},
      symbol: Symbol('ignored'),
      [symbolKey]: 'ignored',
    }
    const cloned = toStructuredCloneable(source)

    expect(cloned).toStrictEqual({ keep: 1, empty: undefined })
    expect(Object.hasOwn(cloned, 'callback')).toBe(false)
    expect(Object.hasOwn(cloned, 'symbol')).toBe(false)
    expect(Object.hasOwn(cloned, symbolKey)).toBe(false)
  })

  it('should keep an own __proto__ key as data', () => {
    const source = JSON.parse(
      '{"__proto__":{"polluted":true},"safe":1}',
    ) as Record<string, unknown>
    const cloned = toStructuredCloneable(source)

    expect(Object.getPrototypeOf(cloned)).toBe(Object.prototype)
    expect(Object.hasOwn(cloned, '__proto__')).toBe(true)
    expect(Object.getOwnPropertyDescriptor(cloned, '__proto__')).toStrictEqual({
      value: { polluted: true },
      writable: true,
      enumerable: true,
      configurable: true,
    })
    expect(Object.hasOwn(Object.prototype, 'polluted')).toBe(false)
  })

  it('should clone class instances and tagged objects as plain objects', () => {
    const noop = (): void => {}

    class EngineOptions {
      nested = reactive({ count: 1 })
      callback = noop

      method(): number {
        return this.nested.count
      }
    }

    const ownTaggedOptions = new EngineOptions()

    Object.defineProperty(ownTaggedOptions, Symbol.toStringTag, {
      value: 'OwnTag',
    })

    class PrototypeTaggedOptions {
      nested = reactive({ enabled: true })
      callback = noop
    }

    Object.defineProperty(
      PrototypeTaggedOptions.prototype,
      Symbol.toStringTag,
      { value: 'PrototypeTag' },
    )

    const ownTagged = toStructuredCloneable(ownTaggedOptions)
    const prototypeTagged = toStructuredCloneable(new PrototypeTaggedOptions())

    expect(ownTagged).toStrictEqual({ nested: { count: 1 } })
    expect(prototypeTagged).toStrictEqual({ nested: { enabled: true } })
    expect(Object.getPrototypeOf(ownTagged)).toBe(Object.prototype)
    expect(Object.getPrototypeOf(prototypeTagged)).toBe(Object.prototype)
  })

  it('should detect Map and Set by brand instead of Symbol.toStringTag', () => {
    class TaggedMap extends Map<unknown, unknown> {}

    Object.defineProperty(TaggedMap.prototype, Symbol.toStringTag, {
      value: 'CustomMap',
    })

    class TaggedSet extends Set<unknown> {}

    Object.defineProperty(TaggedSet.prototype, Symbol.toStringTag, {
      value: 'CustomSet',
    })

    const map = new TaggedMap([
      ['nested', reactive({ count: 1 })],
      ['callback', (): void => {}],
    ])
    const set = new TaggedSet([reactive({ count: 2 }), (): void => {}])
    const mapTaggedAsObject = new Map<string, unknown>([
      ['nested', { ok: true }],
    ])

    Object.defineProperty(mapTaggedAsObject, Symbol.toStringTag, {
      value: 'Object',
      configurable: true,
    })

    expect(toStructuredCloneable(map)).toStrictEqual(
      new Map<string, unknown>([['nested', { count: 1 }]]),
    )
    expect(toStructuredCloneable(set)).toStrictEqual(
      new Set<unknown>([{ count: 2 }]),
    )
    expect(toStructuredCloneable(mapTaggedAsObject)).toStrictEqual(
      new Map<string, unknown>([['nested', { ok: true }]]),
    )
  })

  it('should preserve shared and cyclic references', () => {
    const shared = reactive({ label: 'shared' })
    const map = new Map<string, unknown>()
    const set = new Set<unknown>()

    map.set('shared', shared)
    map.set('self', map)
    set.add(shared)
    set.add(set)

    const source = reactive({ shared, map, set })
    const cloned = toStructuredCloneable(source)

    expect(cloned.shared).not.toBe(shared)
    expect(cloned.map.get('shared')).toBe(cloned.shared)
    expect(cloned.map.get('self')).toBe(cloned.map)
    expect(cloned.set.has(cloned.shared)).toBe(true)
    expect(cloned.set.has(cloned.set)).toBe(true)
    expect(cloned.shared).toStrictEqual({ label: 'shared' })
    expect(map.get('self')).toBe(map)
    expect(() => structuredClone(cloned)).not.toThrow()
  })

  it('should pass through supported built-ins', () => {
    const date = new Date('2026-01-02T03:04:05.000Z')
    const regexp = /value/giu
    const buffer = new ArrayBuffer(4)
    const typedArray = new Uint8Array(buffer)
    const dataView = new DataView(buffer)
    const blob = new Blob(['value'])
    const sharedBuffer = new SharedArrayBuffer(4)
    const source = readonly({
      date,
      regexp,
      buffer,
      typedArray,
      dataView,
      blob,
      sharedBuffer,
    })
    const cloned = toStructuredCloneable(source)

    expect(cloned.date).toBe(date)
    expect(cloned.regexp).toBe(regexp)
    expect(cloned.buffer).toBe(buffer)
    expect(cloned.typedArray).toBe(typedArray)
    expect(cloned.dataView).toBe(dataView)
    expect(cloned.blob).toBe(blob)
    expect(cloned.sharedBuffer).toBe(sharedBuffer)
    expect(() => structuredClone(cloned)).not.toThrow()
  })
})
