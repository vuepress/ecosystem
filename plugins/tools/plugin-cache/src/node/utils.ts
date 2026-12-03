import { fs, path } from 'vuepress/utils'

export const readJson = async <Data = unknown>(
  filepath: string,
): Promise<Data | null> => {
  try {
    return (await fs.readJSON(filepath, 'utf-8')) as Data
  } catch {
    return null
  }
}

// oxlint-disable-next-line typescript/no-unnecessary-type-parameters
export const readJSONSync = <Data = unknown>(filepath: string): Data | null => {
  try {
    return fs.readJSONSync(filepath, 'utf-8') as Data
  } catch {
    return null
  }
}

/*
 * Writes to the same file are serialized through this queue: the debounced
 * write of the render cache can otherwise overlap a write triggered right
 * after it, and the slower one would overwrite the newer data.
 */
const writeQueues = new Map<string, Promise<void>>()

let temporaryFileId = 0

/*
 * Write through a unique temporary file in the same directory, then rename it
 * over the target. A process interrupted in the middle of a write therefore
 * leaves the previous file intact instead of a truncated one.
 */
const writeJSONAtomic = async (
  filepath: string,
  data: unknown,
): Promise<void> => {
  const temporaryFilepath = `${filepath}.${process.pid}.${temporaryFileId}.tmp`

  temporaryFileId += 1

  try {
    await fs.writeJSON(temporaryFilepath, data, 'utf-8')
    await fs.rename(temporaryFilepath, filepath)
  } catch (err) {
    // A failed write must not leave a temporary file behind.
    await fs.remove(temporaryFilepath).catch(() => null)
    throw err
  }
}

/**
 * Write JSON to a file atomically.
 *
 * The write goes to a unique temporary file that is renamed over the target,
 * and the writes to the same target are serialized.
 *
 * 原子地写入 JSON 文件。
 *
 * 写入会先落到唯一的临时文件，再重命名覆盖目标文件；同一目标的写入会串行执行。
 *
 * @param filepath - Target file path / 目标文件路径
 * @param data - Data to write / 要写入的数据
 * @returns A promise resolved when the file is written / 文件写入完成时 resolve 的
 *   Promise
 */
export const writeJSON = (filepath: string, data: unknown): Promise<void> => {
  const previous = writeQueues.get(filepath) ?? Promise.resolve()

  // A failed write must not block the writes queued after it.
  const write = previous
    .catch(() => null)
    .then(() => writeJSONAtomic(filepath, data))

  writeQueues.set(filepath, write)

  // Forget the queue entry once the last write of the file is settled.
  const cleanup = (): void => {
    if (writeQueues.get(filepath) === write) writeQueues.delete(filepath)
  }

  void write.then(cleanup).catch(cleanup)

  return write
}

/**
 * Wait for the pending writes of the given files.
 *
 * A failed write is ignored, the caller of `writeJSON` already reports it.
 *
 * 等待指定文件的挂起写入。
 *
 * 失败的写入会被忽略，`writeJSON` 的调用方已经报告了该错误。
 *
 * @param filepaths - Files to wait for / 要等待的文件
 * @returns A promise resolved when the writes are settled / 写入结束后 resolve 的
 *   Promise
 */
export const flushWrites = async (
  filepaths: Iterable<string>,
): Promise<void> => {
  const writes = [...filepaths].flatMap((filepath) => {
    const write = writeQueues.get(filepath)

    return write ? [write] : []
  })

  // A failed write is already reported by its caller.
  await Promise.allSettled(writes)
}

const FALLBACK_SPEED = 0.15

export const checkIOSpeed = (cwd = process.cwd()): number => {
  try {
    const tmp = path.join(cwd, 'tmp')
    fs.writeFileSync(tmp, '{}', 'utf-8')
    const start = performance.now()
    readJSONSync(tmp)
    const end = performance.now()
    fs.unlinkSync(tmp)
    return end - start
  } catch {
    return FALLBACK_SPEED
  }
}
