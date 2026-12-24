import { createTestApp } from '@vuepress/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Page } from 'vuepress/core'

import type {
  removeSearchIndex,
  updateSearchIndex,
} from '../src/node/prepare.js'
import { slimsearchPlugin } from '../src/node/slimsearchPlugin.js'

const { removeSearchIndexMock, updateSearchIndexMock } = vi.hoisted(() => ({
  removeSearchIndexMock: vi.fn<typeof removeSearchIndex>(),
  updateSearchIndexMock: vi.fn<typeof updateSearchIndex>(),
}))

vi.mock(import('../src/node/prepare.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    removeSearchIndex: removeSearchIndexMock,
    updateSearchIndex: updateSearchIndexMock,
  }
})

const createDeferred = (): {
  promise: Promise<void>
  resolve: () => void
  reject: (error: Error) => void
} => {
  let settle!: () => void
  let fail!: (error: Error) => void
  const promise = new Promise<void>((resolve, reject) => {
    settle = resolve
    fail = reject
  })

  return { promise, resolve: settle, reject: fail }
}

const createPage = (path: string): Page =>
  ({ path, pathLocale: '/' }) as unknown as Page

describe('onPageUpdated', () => {
  const cleanupTasks: (() => void)[] = []

  // oxlint-disable-next-line vitest/no-hooks
  afterEach(() => {
    updateSearchIndexMock.mockReset()
    removeSearchIndexMock.mockReset()
    for (const cleanup of cleanupTasks.splice(0)) cleanup()
  })

  it('should serialize concurrent updates and continue after a rejection', async () => {
    const app = await createTestApp()

    cleanupTasks.push(() => app.cleanup())

    const events: string[] = []
    const started = createDeferred()
    const gate = createDeferred()

    updateSearchIndexMock.mockImplementationOnce(async () => {
      events.push('update-1:start')
      started.resolve()
      await gate.promise
      events.push('update-1:end')
    })
    removeSearchIndexMock.mockImplementationOnce(() => {
      events.push('delete-2')

      return Promise.resolve()
    })
    updateSearchIndexMock.mockImplementationOnce(() => {
      events.push('update-3')

      return Promise.resolve()
    })

    const plugin = slimsearchPlugin({ hotReload: true })(app)
    const onPageUpdated = plugin.onPageUpdated!

    const first = onPageUpdated(
      app,
      'update',
      createPage('/first.html'),
      createPage('/first-old.html'),
    )

    await started.promise

    const second = onPageUpdated(
      app,
      'delete',
      null,
      createPage('/second.html'),
    )
    const third = onPageUpdated(
      app,
      'update',
      createPage('/third.html'),
      createPage('/third-old.html'),
    )

    expect(updateSearchIndexMock).toHaveBeenCalledTimes(1)
    expect(removeSearchIndexMock).not.toHaveBeenCalled()
    expect(events).toStrictEqual(['update-1:start'])

    gate.reject(new Error('update failed'))

    const results = await Promise.allSettled([first, second, third])

    expect(results.map(({ status }) => status)).toStrictEqual([
      'rejected',
      'fulfilled',
      'fulfilled',
    ])
    expect(events).toStrictEqual(['update-1:start', 'delete-2', 'update-3'])
    expect(updateSearchIndexMock).toHaveBeenCalledTimes(2)
    expect(removeSearchIndexMock).toHaveBeenCalledTimes(1)
  })

  it('should not let a failing instance block another instance', async () => {
    const app = await createTestApp()

    cleanupTasks.push(() => app.cleanup())

    const gate = createDeferred()

    updateSearchIndexMock.mockImplementationOnce(async () => {
      await gate.promise
    })
    updateSearchIndexMock.mockResolvedValueOnce()

    const firstPlugin = slimsearchPlugin({ hotReload: true })(app)
    const secondPlugin = slimsearchPlugin({ hotReload: true })(app)

    const first = firstPlugin.onPageUpdated!(
      app,
      'update',
      createPage('/first.html'),
      createPage('/first-old.html'),
    )
    const second = secondPlugin.onPageUpdated!(
      app,
      'update',
      createPage('/second.html'),
      createPage('/second-old.html'),
    )

    await expect(second).resolves.toBeUndefined()
    expect(updateSearchIndexMock).toHaveBeenCalledTimes(2)

    gate.resolve()

    await expect(first).resolves.toBeUndefined()
  })
})
