import { setImmediate as waitImmediate } from 'node:timers/promises'

import { vi } from 'vitest'
import { fs } from 'vuepress/utils'

type Priority = 'remove-first' | 'write-first'

type FsOperation =
  | {
      kind: 'write'
      filePath: string
      run: () => Promise<void>
      resolve: () => void
      reject: (reason: unknown) => void
    }
  | {
      kind: 'remove'
      filePath: string
      run: () => Promise<void>
      resolve: () => void
      reject: (reason: unknown) => void
    }

const originalOutputFile = fs.outputFile.bind(fs)
const originalRemove = fs.remove.bind(fs)

const settle = async (): Promise<void> => {
  for (let turn = 0; turn < 8; turn++) await waitImmediate()
}

/**
 * Gate the file writes and removals so concurrent tests can control their
 * order.
 */
export const createDeferredFs = (): {
  /**
   * Run the queued operations in the chosen order.
   *
   * @param priority - Kind of operation to run before the others
   */
  drain: (priority: Priority) => Promise<void>
  /** Wait until the next filesystem operation is pending. */
  waitForPending: () => Promise<void>
  /** Restore the filesystem methods. */
  restore: () => void
} => {
  let pending: FsOperation[] = []

  const outputFileSpy = vi.spyOn(fs, 'outputFile').mockImplementation(
    (file: string, data: string | Uint8Array) =>
      new Promise<void>((resolve, reject) => {
        pending.push({
          kind: 'write',
          filePath: file,
          run: async () => {
            await originalOutputFile(file, data)
          },
          resolve: () => resolve(),
          reject,
        })
      }),
  )

  const removeSpy = vi.spyOn(fs, 'remove').mockImplementation(
    (target: string) =>
      new Promise<void>((resolve, reject) => {
        pending.push({
          kind: 'remove',
          filePath: target,
          run: async () => {
            await originalRemove(target)
          },
          resolve: () => resolve(),
          reject,
        })
      }),
  )

  const takeNext = (priority: Priority): FsOperation | undefined => {
    if (pending.length === 0) return undefined

    const preferredKind = priority === 'remove-first' ? 'remove' : 'write'
    const preferredIndex = pending.findIndex(
      (operation) => operation.kind === preferredKind,
    )

    return pending.splice(preferredIndex === -1 ? 0 : preferredIndex, 1)[0]
  }

  const drain = async (priority: Priority): Promise<void> => {
    await settle()

    for (;;) {
      const operation = takeNext(priority)

      if (operation) {
        try {
          await operation.run()
          operation.resolve()
        } catch (error) {
          operation.reject(error)
        }
        await settle()
      } else {
        await settle()
        if (pending.length === 0) return
      }
    }
  }

  return {
    drain,
    waitForPending: async (): Promise<void> => {
      while (pending.length === 0) await waitImmediate()
    },
    restore: () => {
      pending = []
      outputFileSpy.mockRestore()
      removeSpy.mockRestore()
    },
  }
}
