import { describe, expect, it } from 'vitest'
import {
  Fragment,
  createCommentVNode,
  createTextVNode,
  createVNode,
  h,
} from 'vue'

import { isSlotContentEmpty } from '../../src/client/utils/isSlotContentEmpty.js'

describe(isSlotContentEmpty, () => {
  it('treats nullish and blank string content as empty', () => {
    expect(isSlotContentEmpty(null)).toBe(true)
    expect(isSlotContentEmpty(undefined)).toBe(true)
    expect(isSlotContentEmpty('')).toBe(true)
    expect(isSlotContentEmpty(' \n\t')).toBe(true)
    expect(isSlotContentEmpty('content')).toBe(false)
  })

  it('treats empty VNode arrays as empty', () => {
    expect(isSlotContentEmpty([])).toBe(true)
    expect(isSlotContentEmpty([h('div')])).toBe(false)
  })

  it('treats comment and blank text VNodes as empty', () => {
    expect(isSlotContentEmpty(createCommentVNode('hidden'))).toBe(true)
    expect(isSlotContentEmpty(createTextVNode(''))).toBe(true)
    expect(isSlotContentEmpty(createTextVNode(' \n'))).toBe(true)
    expect(isSlotContentEmpty(createTextVNode('content'))).toBe(false)
    expect(
      isSlotContentEmpty([
        createCommentVNode('hidden'),
        createTextVNode(''),
        createTextVNode(' \t'),
      ]),
    ).toBe(true)
    expect(isSlotContentEmpty([createTextVNode('content')])).toBe(false)
  })

  it('treats empty fragment VNodes as empty', () => {
    expect(isSlotContentEmpty(createVNode(Fragment))).toBe(true)
    expect(isSlotContentEmpty(createVNode(Fragment, null, ''))).toBe(true)
    expect(isSlotContentEmpty(createVNode(Fragment, null, ' \n'))).toBe(true)
    expect(isSlotContentEmpty(createVNode(Fragment, null, []))).toBe(true)
    expect(
      isSlotContentEmpty(
        createVNode(Fragment, null, [
          createCommentVNode('hidden'),
          createTextVNode(''),
          createVNode(Fragment, null, [createTextVNode(' ')]),
        ]),
      ),
    ).toBe(true)
    expect(
      isSlotContentEmpty(
        createVNode(Fragment, null, [createTextVNode('content')]),
      ),
    ).toBe(false)
    expect(isSlotContentEmpty(createVNode(Fragment, null, 'content'))).toBe(
      false,
    )
    expect(isSlotContentEmpty(createVNode(Fragment, null, [h('span')]))).toBe(
      false,
    )
  })

  it('keeps non-empty VNodes non-empty', () => {
    expect(isSlotContentEmpty(h('div'))).toBe(false)
    expect(
      isSlotContentEmpty([
        createCommentVNode('hidden'),
        createTextVNode('content'),
      ]),
    ).toBe(false)
  })
})
