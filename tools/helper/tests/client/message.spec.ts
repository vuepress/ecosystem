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
