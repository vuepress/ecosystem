// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the message container, timers and spies are reset after each test
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Message } from '../../src/client/utils/message.js'

const getMessageElement = (
  message: Message,
  messageId: number,
): HTMLDivElement => {
  const messageElement = message.getElement(messageId)

  if (!messageElement) throw new Error(`Message ${messageId} does not exist`)

  return messageElement
}

interface MockCloseAnimationOverrides {
  animationDelay?: string
  animationDuration?: string
  animationName?: string
}

const mockCloseAnimation = (
  overrides: MockCloseAnimationOverrides = {},
): void => {
  vi.spyOn(globalThis, 'getComputedStyle').mockReturnValue({
    animationDelay: '0s',
    animationDuration: '0.3s',
    animationName: 'message-move-out',
    ...overrides,
  } as unknown as CSSStyleDeclaration)
}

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
    expect(getMessageElement(message, firstId).textContent).toBe('first')
    expect(getMessageElement(message, secondId).textContent).toBe('second')
  })

  it('should not throw when closing an unknown id', () => {
    expect(() => message.close(999_999)).not.toThrow()
  })

  it('should use the vp-prefixed container id and item class', () => {
    expect(Message.containerElement.id).toBe('vp-message-container')

    const messageId = message.pop('message', 0)
    const messageElement = getMessageElement(message, messageId)

    expect(messageElement.classList.contains('vp-message-item')).toBe(true)
    expect(messageElement.classList.contains('move-in')).toBe(true)
  })

  it('should remove the element and reset the state when no close animation is applied', () => {
    const messageId = message.pop('message', 0)
    const messageElement = getMessageElement(message, messageId)

    message.close(messageId)

    expect(message.getElement(messageId)).toBeUndefined()
    expect(messageElement.isConnected).toBe(false)
  })

  it('should remove the element after the close animation ends', () => {
    mockCloseAnimation()

    const messageId = message.pop('message', 0)
    const messageElement = getMessageElement(message, messageId)

    message.close(messageId)

    expect(messageElement.isConnected).toBe(true)

    messageElement.dispatchEvent(new Event('animationend'))

    expect(message.getElement(messageId)).toBeUndefined()
    expect(messageElement.isConnected).toBe(false)
  })

  it('should ignore the animation end of a child element', () => {
    mockCloseAnimation()

    const messageId = message.pop('<span class="child">child</span>', 0)
    const messageElement = getMessageElement(message, messageId)
    const childElement = messageElement.querySelector('.child')!

    message.close(messageId)

    childElement.dispatchEvent(new Event('animationend', { bubbles: true }))

    expect(messageElement.isConnected).toBe(true)

    messageElement.dispatchEvent(new Event('animationend'))

    expect(messageElement.isConnected).toBe(false)
  })

  it('should remove the element immediately when the close animation has zero duration', () => {
    mockCloseAnimation({ animationDuration: '0s', animationDelay: '0s' })

    const messageId = message.pop('message', 0)
    const messageElement = getMessageElement(message, messageId)

    message.close(messageId)

    expect(message.getElement(messageId)).toBeUndefined()
    expect(messageElement.isConnected).toBe(false)
  })

  it('should remove the element if animationend never fires', () => {
    vi.useFakeTimers()
    mockCloseAnimation()

    const messageId = message.pop('message', 0)
    const messageElement = getMessageElement(message, messageId)

    message.close(messageId)

    expect(messageElement.isConnected).toBe(true)

    vi.advanceTimersByTime(300)

    expect(messageElement.isConnected).toBe(true)

    vi.advanceTimersByTime(100)

    expect(message.getElement(messageId)).toBeUndefined()
    expect(messageElement.isConnected).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('should clear the fallback close timer when animationend fires', () => {
    vi.useFakeTimers()
    mockCloseAnimation()

    const messageId = message.pop('message', 0)
    const messageElement = getMessageElement(message, messageId)

    message.close(messageId)

    expect(vi.getTimerCount()).toBe(1)

    messageElement.dispatchEvent(new Event('animationend'))

    expect(message.getElement(messageId)).toBeUndefined()
    expect(messageElement.isConnected).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('should only remove its own elements and shared container when empty', () => {
    const otherMessage = new Message()

    try {
      const firstId = message.pop('first', 0)
      const secondId = otherMessage.pop('second', 0)
      const firstElement = getMessageElement(message, firstId)
      const secondElement = getMessageElement(otherMessage, secondId)

      message.destroy()

      expect(message.getElement(firstId)).toBeUndefined()
      expect(firstElement.isConnected).toBe(false)
      expect(secondElement.isConnected).toBe(true)
      expect(document.querySelector('#vp-message-container')).not.toBeNull()

      otherMessage.destroy()

      expect(otherMessage.getElement(secondId)).toBeUndefined()
      expect(secondElement.isConnected).toBe(false)
      expect(document.querySelector('#vp-message-container')).toBeNull()
    } finally {
      otherMessage.destroy()
    }
  })

  it('should clear the auto close timer when the message is closed', () => {
    vi.useFakeTimers()

    const messageId = message.pop('message', 1000)

    message.close(messageId)

    expect(vi.getTimerCount()).toBe(0)
  })

  it('should clear the auto close timers when the instance is destroyed', () => {
    vi.useFakeTimers()

    message.pop('first', 1000)
    message.pop('second', 2000)

    expect(vi.getTimerCount()).toBe(2)

    message.destroy()

    expect(vi.getTimerCount()).toBe(0)
  })

  it('should not throw when the timer closes a message that is already removed', () => {
    vi.useFakeTimers()

    const messageId = message.pop('message', 1000)
    const messageElement = getMessageElement(message, messageId)

    message.close(messageId)
    messageElement.dispatchEvent(new Event('animationend'))

    expect(message.getElement(messageId)).toBeUndefined()

    expect(() => vi.advanceTimersByTime(1000)).not.toThrow()
  })
})
