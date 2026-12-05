// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'

import { isFocusingTextControl } from '../../src/client/utils/isFocusingTextControl.js'

const createElement = (tagName: string): HTMLElement => {
  const element = document.createElement(tagName)

  document.body.append(element)

  return element
}

describe(isFocusingTextControl, () => {
  it('should detect a focused text control', () => {
    const input = createElement('input')
    const textarea = createElement('textarea')
    const select = createElement('select')

    input.focus()

    expect(isFocusingTextControl(input)).toBe(true)

    textarea.focus()

    expect(isFocusingTextControl(textarea)).toBe(true)

    select.focus()

    expect(isFocusingTextControl(select)).toBe(true)
  })

  it('should detect a focused contenteditable element', () => {
    const editor = createElement('div')

    editor.setAttribute('contenteditable', 'true')
    editor.focus()

    expect(isFocusingTextControl(editor)).toBe(true)
  })

  it('should detect an empty contenteditable attribute', () => {
    const editor = createElement('div')

    editor.setAttribute('contenteditable', '')
    editor.focus()

    expect(isFocusingTextControl(editor)).toBe(true)
  })

  it('should detect the plaintext-only contenteditable state', () => {
    const editor = createElement('div')

    editor.setAttribute('contenteditable', 'plaintext-only')
    editor.focus()

    expect(isFocusingTextControl(editor)).toBe(true)
  })

  it('should ignore invalid contenteditable values', () => {
    const editor = createElement('div')

    editor.setAttribute('contenteditable', 'inherit')
    editor.focus()

    expect(isFocusingTextControl(editor)).toBe(false)

    editor.setAttribute('contenteditable', 'FALSE')
    editor.focus()

    expect(isFocusingTextControl(editor)).toBe(false)
  })

  it('should ignore contenteditable="false"', () => {
    const editor = createElement('div')

    editor.setAttribute('contenteditable', 'false')
    editor.focus()

    expect(isFocusingTextControl(editor)).toBe(false)
  })

  it('should detect an event target inside a contenteditable element', () => {
    const editor = createElement('div')
    const child = document.createElement('span')

    editor.setAttribute('contenteditable', 'true')
    editor.append(child)
    editor.focus()

    expect(isFocusingTextControl(child)).toBe(true)
  })

  it('should ignore a target outside the focused element', () => {
    const input = createElement('input')
    const button = createElement('button')

    input.focus()

    expect(isFocusingTextControl(button)).toBe(false)
  })

  it('should ignore non-element targets', () => {
    expect(isFocusingTextControl(document)).toBe(false)
    expect(isFocusingTextControl(window)).toBe(false)
  })
})
