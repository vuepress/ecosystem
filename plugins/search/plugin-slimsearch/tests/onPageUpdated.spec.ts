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
} => {
  let settle!: () => void
  const promise = new Promise<void>((resolve) => {
    settle = resolve
  })

  return { promise, resolve: settle }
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

  it('should delegate updates and removals to the serialized index operations', async () => {
    const app = await createTestApp()

    cleanupTasks.push(() => app.cleanup())

    const plugin = slimsearchPlugin({ hotReload: true })(app)
    const onPageUpdated = plugin.onPageUpdated!
    const oldPage = createPage('/old.html')
    const newPage = createPage('/new.html')

    await onPageUpdated(app, 'update', newPage, oldPage)

    expect(updateSearchIndexMock).toHaveBeenCalledTimes(1)
    expect(updateSearchIndexMock.mock.calls[0]?.[0]).toBe(app)
    expect(updateSearchIndexMock.mock.calls[0]?.[3]).toBe(newPage)
    expect(updateSearchIndexMock.mock.calls[0]?.[4]).toBe(oldPage)
    expect(removeSearchIndexMock).not.toHaveBeenCalled()

    await onPageUpdated(app, 'delete', null, oldPage)

    expect(removeSearchIndexMock).toHaveBeenCalledTimes(1)
    expect(removeSearchIndexMock.mock.calls[0]?.[0]).toBe(app)
    expect(removeSearchIndexMock.mock.calls[0]?.[2]).toBe(oldPage)
  })

  it('should ignore page updates when hot reload is disabled', async () => {
    const app = await createTestApp()

    cleanupTasks.push(() => app.cleanup())

    const plugin = slimsearchPlugin({ hotReload: false })(app)

    await plugin.onPageUpdated!(
      app,
      'update',
      createPage('/new.html'),
      createPage('/old.html'),
    )
    await plugin.onPageUpdated!(app, 'delete', null, createPage('/old.html'))

    expect(updateSearchIndexMock).not.toHaveBeenCalled()
    expect(removeSearchIndexMock).not.toHaveBeenCalled()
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
