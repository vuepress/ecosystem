import { describe, expect, it } from 'vitest'

import { PathStore } from '../src/node/pathStore.js'
import { runDevSearchUpdate } from '../src/node/updateQueue.js'

const createDeferred = (): {
  promise: Promise<void>
  resolve: () => void
} => {
  let resolveDeferred!: () => void
  const promise = new Promise<void>((resolve) => {
    resolveDeferred = resolve
  })

  return { promise, resolve: resolveDeferred }
}

describe(runDevSearchUpdate, () => {
  it('should run updates of the same path store exclusively in invocation order', async () => {
    const store = new PathStore()
    const firstGate = createDeferred()
    const order: string[] = []

    const first = runDevSearchUpdate(store, async () => {
      order.push('first start')
      await firstGate.promise
      order.push('first end')
    })
    const second = runDevSearchUpdate(store, () => {
      order.push('second start', 'second end')

      return Promise.resolve()
    })

    await Promise.resolve()

    expect(order).toStrictEqual(['first start'])

    firstGate.resolve()
    await Promise.all([first, second])

    expect(order).toStrictEqual([
      'first start',
      'first end',
      'second start',
      'second end',
    ])
  })

  it('should allow updates of another path store to run concurrently', async () => {
    const firstStore = new PathStore()
    const secondStore = new PathStore()
    const firstGate = createDeferred()
    const order: string[] = []

    const first = runDevSearchUpdate(firstStore, async () => {
      order.push('first start')
      await firstGate.promise
      order.push('first end')
    })
    const second = runDevSearchUpdate(secondStore, () => {
      order.push('second')

      return Promise.resolve()
    })

    await Promise.resolve()

    expect(order).toStrictEqual(['first start', 'second'])

    firstGate.resolve()
    await Promise.all([first, second])

    expect(order).toStrictEqual(['first start', 'second', 'first end'])
  })

  it('should keep running updates after a failure', async () => {
    const store = new PathStore()
    const order: string[] = []

    const first = runDevSearchUpdate(store, () => {
      order.push('first')

      return Promise.reject(new Error('failed update'))
    })
    const second = runDevSearchUpdate(store, () => {
      order.push('second')

      return Promise.resolve()
    })

    await expect(first).rejects.toThrow('failed update')
    await expect(second).resolves.toBeUndefined()
    expect(order).toStrictEqual(['first', 'second'])
  })
})
