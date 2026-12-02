// @vitest-environment happy-dom
import type { DocSearchProps } from '@docsearch/js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EffectScope } from 'vue'
import { computed, effectScope, nextTick } from 'vue'

import { useDocSearchHotkeyListener } from '../../src/client/composables/useDocSearchHotkeyListener.js'

// oxlint-disable vitest/no-hooks -- the listener scope is disposed after each test

let scope: EffectScope
let callback: ReturnType<typeof vi.fn<() => void>>

const listen = (
  keyboardShortcuts?: DocSearchProps['keyboardShortcuts'],
): void => {
  scope.run(() => {
    useDocSearchHotkeyListener(
      computed(() => ({
        appId: 'appId',
        apiKey: 'apiKey',
        askAi: 'agentId',
        container: '#docsearch-container',
        indices: [] as string[],
        keyboardShortcuts,
      })),
      callback,
    )
  })
}

const press = (target: EventTarget, init: KeyboardEventInit): boolean =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  )

describe('docsearch hotkey listener', () => {
  beforeEach(() => {
    scope = effectScope()
    callback = vi.fn<() => void>()
  })

  afterEach(() => {
    scope.stop()
    document.body.innerHTML = ''
  })

  it('should open on slash when no text control is focused', () => {
    listen()

    const prevented = press(document.body, { key: '/' })

    expect(prevented).toBe(false)
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('should not open on slash while typing in an input', () => {
    listen()

    const input = document.createElement('input')
    document.body.append(input)
    input.focus()

    const prevented = press(input, { key: '/' })

    expect(prevented).toBe(true)
    expect(callback).not.toHaveBeenCalled()
  })

  it('should not open on slash while typing in a textarea', () => {
    listen()

    const textarea = document.createElement('textarea')
    document.body.append(textarea)
    textarea.focus()

    const prevented = press(textarea, { key: '/' })

    expect(prevented).toBe(true)
    expect(callback).not.toHaveBeenCalled()
  })

  it('should not open on slash while typing in a contenteditable element', async () => {
    listen()

    const editor = document.createElement('div')
    editor.setAttribute('contenteditable', '')
    document.body.append(editor)
    editor.focus()
    await nextTick()

    const prevented = press(editor, { key: '/' })

    expect(prevented).toBe(true)
    expect(callback).not.toHaveBeenCalled()
  })

  it('should still open on Ctrl/Cmd+K while typing in an input', () => {
    listen()

    const input = document.createElement('input')
    document.body.append(input)
    input.focus()

    press(input, { key: 'k', ctrlKey: true, metaKey: true })

    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('should respect the disabled slash hotkey', () => {
    listen({ '/': false })

    press(document.body, { key: '/' })

    expect(callback).not.toHaveBeenCalled()
  })
})
