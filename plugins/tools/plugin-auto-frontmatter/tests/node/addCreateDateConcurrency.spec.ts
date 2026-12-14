import type { execFile } from 'node:child_process'
import { availableParallelism } from 'node:os'

import { describe, expect, it, vi } from 'vitest'

import { addCreateDate } from '../../src/node/helper/addCreateDate.js'
import type { AutoFrontmatterContext } from '../../src/node/types.js'

interface ExecFileResult {
  stdout: string
  stderr: string
}

type ExecFileMock = () => Promise<ExecFileResult>

/*
 * `promisify(execFile)` resolves through the custom promisified form of
 * `execFile`, so the mock is registered as its own promisified form, the same
 * way Node does it.
 */
const execFileMock = vi.hoisted(() => {
  const mock = vi.fn<ExecFileMock>()

  ;(mock as unknown as Record<symbol, unknown>)[
    Symbol.for('nodejs.util.promisify.custom')
  ] = mock

  return mock
})

vi.mock(import('node:child_process'), () => ({
  execFile: execFileMock as unknown as typeof execFile,
}))

const GIT_CONCURRENCY = Math.max(1, Math.min(availableParallelism(), 8))

const state = {
  active: 0,
  calls: 0,
  maxActive: 0,
}

describe('addCreateDate > git process concurrency', () => {
  it('should not run more git processes than the limit', async () => {
    execFileMock.mockReset()
    execFileMock.mockImplementation(async (): Promise<ExecFileResult> => {
      state.active += 1
      state.calls += 1
      state.maxActive = Math.max(state.maxActive, state.active)

      await new Promise((resolve) => {
        setTimeout(resolve, 5)
      })

      state.active -= 1

      return { stdout: '1700000000\n', stderr: '' }
    })

    const fileCount = 40
    const files = Array.from(
      { length: fileCount },
      (_, index): AutoFrontmatterContext => ({
        content: '',
        filepath: `/tmp/auto-frontmatter/${index}.md`,
        relativePath: `${index}.md`,
      }),
    )

    await Promise.all(files.map((context) => addCreateDate({}, context)))

    expect(state.calls).toBe(fileCount)
    expect(state.maxActive).toBe(Math.min(fileCount, GIT_CONCURRENCY))
  })
})
