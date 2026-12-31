import { describe, expect, it } from 'vitest'

import { deepAssign } from '../../src/shared/deepAssign.js'

describe('deep merge', () => {
  it('simple merge', () => {
    const object1 = { a: 1 }
    const object2 = { b: 2 }

    const ans1 = deepAssign(object1, object2)

    expect(ans1).toStrictEqual({ a: 1, b: 2 })

    const object3 = { a: 'mister-hope' }
    const object4 = { '%': 'special', 'b': false }

    const ans2 = deepAssign(object3, object4)

    expect(ans2).toStrictEqual({
      'a': 'mister-hope',
      '%': 'special',
      'b': false,
    })
  })

  it('simple merge can cover value', () => {
    const object1 = { a: 1 }
    const object2 = { a: 2 }

    const ans1 = deepAssign(object1, object2)

    expect(ans1).toStrictEqual({ a: 2 })

    const object3 = { '%': 'mister-hope', 'b': true, 'c': 1 }
    const object4 = { '%': 'special', 'b': false, 'd': '2' }

    const ans2 = deepAssign(object3, object4)

    expect(ans2).toStrictEqual({
      '%': 'special',
      'b': false,
      'c': 1,
      'd': '2',
    })
  })

  it('merge array', () => {
    const object1 = { a: { a: 1 } }
    const object2 = { a: [] }

    const ans1 = deepAssign(object1, object2)

    expect(ans1).toStrictEqual({ a: [] })

    const object3 = { a: [] }
    const object4 = { a: { a: 1 } }

    const ans2 = deepAssign(object3, object4)

    expect(ans2).toStrictEqual({ a: { a: 1 } })
  })

  it('merge object', () => {
    const object1 = { a: { a: 1, b: 2 } }
    const object2 = { a: { b: 1, c: 2 } }

    const ans = deepAssign(object1, object2)

    expect(ans).toStrictEqual({ a: { a: 1, b: 1, c: 2 } })
  })

  it('nest merge', () => {
    const object1 = { a: { a: 1 } }
    const object2 = { a: {} }

    const ans1 = deepAssign(object1, object2)

    expect(ans1).toStrictEqual({ a: { a: 1 } })

    const object3 = { a: { a: 1, b: 2 }, b: 1 }
    const object4 = { a: { a: 2, c: 3 }, b: [], c: false }

    const ans2 = deepAssign(object3, object4)

    expect(ans2).toStrictEqual({
      a: { a: 2, b: 2, c: 3 },
      b: [],
      c: false,
    })
  })

  it('merge multi object', () => {
    const object1 = { a: { a: 1, b: 2 } }
    const object2 = { a: { b: 1, c: 2 } }
    const object3 = { a: { b: 0 }, b: { a: 1 } }

    const ans = deepAssign<Record<string, unknown>>(object1, object2, object3)

    expect(ans).toStrictEqual({ a: { a: 1, b: 0, c: 2 }, b: { a: 1 } })
  })

  it('deep clone nested objects from source', () => {
    const source = { a: { b: { c: 1 } } }

    const result = deepAssign({}, source)

    source.a.b.c = 2

    expect(result).toStrictEqual({ a: { b: { c: 1 } } })
    expect(result.a).not.toBe(source.a)
    expect(result.a.b).not.toBe(source.a.b)
  })

  it('does not mutate the defaults through user data', () => {
    const defaultData = { a: { b: { c: 1 } } }
    const userData = { a: { b: { d: 2 } } }

    const result = deepAssign<Record<string, unknown>>(
      {},
      defaultData,
      userData,
    )

    expect(result).toStrictEqual({ a: { b: { c: 1, d: 2 } } })
    expect(defaultData).toStrictEqual({ a: { b: { c: 1 } } })
  })

  it('ignores prototype key', () => {
    const source: Record<string, unknown> = JSON.parse(
      '{"prototype": {"polluted": true}}',
    )

    const result = deepAssign({}, source)

    expect(Object.hasOwn(result, 'prototype')).toBe(false)
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('deep clones objects and nested arrays inside arrays', () => {
    const source = {
      actions: [{ text: 'OK', meta: { count: 1 } }],
      groups: [[{ nested: true }]],
    }

    const result = deepAssign({}, source)

    expect(result).toStrictEqual({
      actions: [{ text: 'OK', meta: { count: 1 } }],
      groups: [[{ nested: true }]],
    })
    expect(result.actions).not.toBe(source.actions)
    expect(result.actions[0]).not.toBe(source.actions[0])
    expect(result.actions[0].meta).not.toBe(source.actions[0].meta)
    expect(result.groups).not.toBe(source.groups)
    expect(result.groups[0]).not.toBe(source.groups[0])
    expect(result.groups[0][0]).not.toBe(source.groups[0][0])

    result.actions[0].meta.count = 2
    result.groups[0][0].nested = false

    expect({
      count: source.actions[0].meta.count,
      nested: source.groups[0][0].nested,
    }).toStrictEqual({ count: 1, nested: true })
  })

  it('does not share array elements with shared default data', () => {
    const defaultData = {
      notice: { actions: [{ text: 'OK', options: { closable: true } }] },
    }

    const result = deepAssign({}, defaultData)

    result.notice.actions[0].text = 'Changed'
    result.notice.actions[0].options.closable = false

    expect(defaultData).toStrictEqual({
      notice: { actions: [{ text: 'OK', options: { closable: true } }] },
    })
  })

  it('deep clones arrays from override objects', () => {
    const defaults = { items: [{ name: 'default', meta: { flag: true } }] }
    const userData = { items: [{ name: 'user', meta: { flag: true } }] }

    const result = deepAssign({}, defaults, userData)

    expect(result).toStrictEqual({
      items: [{ name: 'user', meta: { flag: true } }],
    })
    expect(result.items[0]).not.toBe(userData.items[0])
    expect(result.items[0].meta).not.toBe(userData.items[0].meta)

    result.items[0].meta.flag = false

    expect(userData.items[0].meta.flag).toBe(true)
  })

  it('keeps non-plain objects inside arrays by reference', () => {
    const date = new Date('2026-01-01T00:00:00Z')
    const regexp = /vuepress/giu
    const map = new Map([['key', { value: 1 }]])
    const set = new Set(['value'])
    const callback = (): string => 'ok'

    const source = { items: [date, regexp, map, set, callback] }
    const result = deepAssign({}, source)

    expect(result.items[0]).toBe(date)
    expect(result.items[1]).toBe(regexp)
    expect(result.items[2]).toBe(map)
    expect(result.items[3]).toBe(set)
    expect(result.items[4]).toBe(callback)
  })

  it('handles cyclic arrays and cyclic objects inside arrays', () => {
    const item: Record<string, unknown> = { name: 'item' }
    const list: unknown[] = [item]
    item.self = item
    item.list = list
    list.push(list)

    const result = deepAssign({}, { list })

    expect(result.list).not.toBe(list)
    expect(result.list[0]).not.toBe(item)
    expect((result.list[0] as Record<string, unknown>).self).toBe(
      result.list[0],
    )
    expect((result.list[0] as Record<string, unknown>).list).toBe(result.list)
    expect(result.list[1]).toBe(result.list)
  })

  it('preserves shared references inside a cloned array', () => {
    const shared = { value: 1 }
    const source = { list: [shared, shared] }

    const result = deepAssign({}, source)

    expect(result.list[0]).not.toBe(shared)
    expect(result.list[0]).toBe(result.list[1])
  })

  it('ignores prototype keys in array elements', () => {
    const source = JSON.parse(
      '{"list":[{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"prototype":{"polluted":true},"safe":1}]}',
    ) as { list: { safe: number }[] }

    const result = deepAssign({}, source)

    expect(result).toStrictEqual({ list: [{ safe: 1 }] })
    expect(Object.hasOwn(result.list[0], '__proto__')).toBe(false)
    expect(Object.hasOwn(result.list[0], 'constructor')).toBe(false)
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })
})
