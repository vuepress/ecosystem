import { describe, expect, it } from 'vitest'

import { createUpdateQueue } from '../src/node/updateQueue.js'

const createDeferred = (): {
  promise: Promise<void>
  resolve: () => void
} => {
  let settle!: () => void
  const promise = new Promise<void>((resolve) => {
    settle = resolve
  })

  return { promise, resolve: settle }
}

describe(createUpdateQueue, () => {
  it('should run the next task only after the previous one settled', async () => {
    const queue = createUpdateQueue()
    const events: string[] = []
    const gate = createDeferred()
    const first = queue.run(async () => {
      events.push('start-1')
      await gate.promise
      events.push('end-1')

      return 1
    })
    const second = queue.run(() => {
      events.push('start-2')

      return 2
    })
    const third = queue.run(() => {
      events.push('start-3')

      return 3
    })

    await Promise.resolve()

    expect(events).toStrictEqual(['start-1'])

    gate.resolve()

    await expect(first).resolves.toBe(1)
    await expect(second).resolves.toBe(2)
    await expect(third).resolves.toBe(3)

    expect(events).toStrictEqual(['start-1', 'end-1', 'start-2', 'start-3'])
  })

  it('should reject the failed task and keep running later tasks', async () => {
    const queue = createUpdateQueue()
    const events: string[] = []
    const failed = queue.run(async () => {
      events.push('start-failed')
      await Promise.resolve()
      throw new Error('update failed')
    })
    const next = queue.run(() => {
      events.push('next')

      return 'done'
    })

    await expect(failed).rejects.toThrow('update failed')
    await expect(next).resolves.toBe('done')

    expect(events).toStrictEqual(['start-failed', 'next'])
  })

  it('should serialize tasks across independent plugin queues', async () => {
    const firstQueue = createUpdateQueue()
    const secondQueue = createUpdateQueue()
    const gate = createDeferred()
    const events: string[] = []
    const first = firstQueue.run(async () => {
      events.push('first-start')
      await gate.promise
      events.push('first-end')
    })
    const second = secondQueue.run(() => {
      events.push('second')
    })

    await second

    expect(events).toStrictEqual(['first-start', 'second'])

    gate.resolve()
    await first

    expect(events).toStrictEqual(['first-start', 'second', 'first-end'])
  })
})
