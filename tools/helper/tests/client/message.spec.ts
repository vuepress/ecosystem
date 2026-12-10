// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the message container, timers and spies are reset after each test
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Message } from '../../src/client/utils/message.js'

describe(Message, () => {
  let message: Message

  beforeEach(() => {
    message = new Message()
  })

  afterEach(() => {
    message.destroy()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('should assign different ids to messages popped in the same millisecond', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)

    const firstId = message.pop('first', 0)
    const secondId = message.pop('second', 0)

    expect(secondId).not.toBe(firstId)
    expect(message.getElement(firstId).textContent).toBe('first')
    expect(message.getElement(secondId).textContent).toBe('second')
  })

  it('should not throw when closing an unknown id', () => {
    expect(() => message.close(999_999)).not.toThrow()
  })

  it('should use the vp-prefixed container id and item class', () => {
    expect(Message.containerElement.id).toBe('vp-message-container')

    const messageId = message.pop('message', 0)
    const messageElement = message.getElement(messageId)

    expect(messageElement.classList.contains('vp-message-item')).toBe(true)
    expect(messageElement.classList.contains('move-in')).toBe(true)
  })

  it('should remove the element and reset the state when no close animation is applied', () => {
    const messageId = message.pop('message', 0)
    const messageElement = message.getElement(messageId)

    message.close(messageId)

    expect(message.getElement(messageId)).toBeUndefined()
    expect(messageElement.isConnected).toBe(false)
  })

  it('should remove the element after the close animation ends', () => {
    vi.spyOn(globalThis, 'getComputedStyle').mockReturnValue({
      animationName: 'message-move-out',
    } as unknown as CSSStyleDeclaration)

    const messageId = message.pop('message', 0)
    const messageElement = message.getElement(messageId)

    message.close(messageId)

    expect(messageElement.isConnected).toBe(true)

    messageElement.dispatchEvent(new Event('animationend'))

    expect(message.getElement(messageId)).toBeUndefined()
    expect(messageElement.isConnected).toBe(false)
  })

  it('should not throw when the timer closes a message that is already removed', () => {
    vi.useFakeTimers()

    const messageId = message.pop('message', 1000)
    const messageElement = message.getElement(messageId)

    message.close(messageId)
    messageElement.dispatchEvent(new Event('animationend'))

    expect(message.getElement(messageId)).toBeUndefined()

    expect(() => vi.advanceTimersByTime(1000)).not.toThrow()
  })
})
