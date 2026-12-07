import { describe, expect, it } from 'vitest'

import { createLimiter } from '../../src/node/utils/createLimiter.js'

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

const multiply = async (value: number): Promise<number> => {
  await delay(0)

  return value * 2
}

describe('create limiter', () => {
  it('should run every task and resolve with its result', async () => {
    const limit = createLimiter(2)

    const results = await Promise.all(
      [1, 2, 3, 4, 5].map((value) => limit(() => multiply(value))),
    )

    expect(results).toStrictEqual([2, 4, 6, 8, 10])
  })

  it('should cap the number of concurrently running tasks', async () => {
    const limit = createLimiter(3)
    let active = 0
    let maxActive = 0

    const run = async (): Promise<void> => {
      active += 1
      maxActive = Math.max(maxActive, active)
      await delay(5)
      active -= 1
    }

    await Promise.all(Array.from({ length: 12 }, () => limit(() => run())))

    expect(maxActive).toBe(3)
    expect(active).toBe(0)
  })

  it('should keep running queued tasks after a task fails', async () => {
    const limit = createLimiter(1)

    const failing = limit(() => Promise.reject(new Error('boom')))
    const succeeding = limit(() => Promise.resolve('ok'))

    await expect(failing).rejects.toThrow('boom')
    await expect(succeeding).resolves.toBe('ok')
  })

  it.each([0, -1, Number.NaN])(
    'should run tasks sequentially when the concurrency is %s',
    async (concurrency) => {
      const limit = createLimiter(concurrency)
      let active = 0
      let maxActive = 0

      const run = async (): Promise<void> => {
        active += 1
        maxActive = Math.max(maxActive, active)
        await delay(2)
        active -= 1
      }

      await Promise.all(Array.from({ length: 4 }, () => limit(() => run())))

      expect(maxActive).toBe(1)
    },
  )
})
