import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import path from 'node:path'

/**
 * Root directory of the `@vuepress/test-utils` package
 *
 * It is resolved from this file, so it is the same in the Node.js plugin (which
 * runs in the Vite main thread) and in the test files (which run in the Vitest
 * worker). It is used to derive a per-installation directory, so that parallel
 * checkouts do not share generated modules.
 *
 * `@vuepress/test-utils` 包的根目录
 *
 * 它从本文件解析，因此在 Node.js 插件（运行于 Vite 主线程）与测试文件（运行于 Vitest worker）中一致。
 * 它用于派生每个安装目录，使并行 checkout 不会共享生成模块。
 */
const packageRoot = path.resolve(import.meta.dirname, '../..')

/**
 * Resolve a path next to the Node.js entry files
 *
 * `@vuepress/test-utils` is used from `src/` in this repository, and from
 * `dist/node/` in the published package. This file is bundled into the Node.js
 * entry, so the directory of this file is the directory of the entries in both
 * cases. The files of `./plugin/` are one level deeper in `src/`, so they must
 * resolve their paths through this function instead of `import.meta.dirname`.
 *
 * 解析 Node.js 入口文件旁边的路径
 *
 * 本包在本仓库中从 `src/` 使用，在发布后从 `dist/node/` 使用。本文件会被打包进 Node.js 入口，
 * 因此在两种情况下它所在的目录都是这些入口的目录。`./plugin/` 下的文件在 `src/` 中深一层， 所以它们必须通过本函数解析路径，而不能使用
 * `import.meta.dirname`。
 *
 * @param segments - The path segments / 路径片段
 * @returns The resolved path / 解析出的路径
 */
export const resolveNodeEntryPath = (...segments: string[]): string =>
  path.resolve(import.meta.dirname, ...segments)

const packageHash = createHash('sha1')
  .update(packageRoot)
  .digest('hex')
  .slice(0, 8)

/**
 * Directory that holds the generated modules created by `stubModule()`
 *
 * It lives in the OS temp directory, because the Vite main thread and the
 * Vitest workers are different threads and can only share state through the
 * filesystem.
 *
 * 由 `stubModule()` 创建的生成模块所在的目录
 *
 * 它位于操作系统临时目录，因为 Vite 主线程与 Vitest worker 是不同的线程，只能通过文件系统共享状态。
 */
export const TEST_MODULES_DIR = path.join(
  tmpdir(),
  `vuepress-test-utils-${packageHash}`,
)

const INVALID_PATH_CHARACTER_PATTERN = /[%<>:"\\|?*\p{Cc}]/gu

const RESERVED_DEVICE_NAME_PATTERN =
  /^(?:CON|PRN|AUX|NUL|COM[0-9¹²³]|LPT[0-9¹²³]|CONIN\$|CONOUT\$)$/iu

const encodePathCharacter = (character: string): string =>
  `%${character.codePointAt(0)!.toString(16).toUpperCase().padStart(2, '0')}`

// Scan suffixes directly instead of using anchored quantifiers so module ids
// with long trailing runs cannot trigger quadratic regex backtracking.
const stripTrailingSpaces = (value: string): string => {
  let end = value.length

  while (end > 0 && value[end - 1] === ' ') end -= 1

  return value.slice(0, end)
}

const encodeTrailingDotsAndSpaces = (value: string): string => {
  let end = value.length

  while (end > 0 && (value[end - 1] === ' ' || value[end - 1] === '.')) end -= 1

  if (end === value.length) return value

  const trailing = Array.from(value.slice(end), (character) =>
    encodePathCharacter(character),
  ).join('')

  return `${value.slice(0, end)}${trailing}`
}

const isReservedDeviceName = (segment: string): boolean => {
  // Windows ignores trailing spaces in the stem before the first extension
  // separator, so `CON .txt` still refers to the `CON` device.
  const [stem = ''] = segment.split(/[.:]/u)

  return RESERVED_DEVICE_NAME_PATTERN.test(stripTrailingSpaces(stem))
}

const encodePathSegment = (segment: string): string => {
  // `.` and `..` would traverse or omit a directory, and an empty segment
  // would be normalized away, so they are encoded as well. The `/` token cannot
  // be produced by a segment because ids are split on `/` before encoding.
  if (segment === '') return encodePathCharacter('/')
  if (segment === '.' || segment === '..') return segment.replaceAll('.', '%2E')

  // Windows ignores trailing dots and spaces of a segment.
  let encoded = encodeTrailingDotsAndSpaces(
    segment.replaceAll(INVALID_PATH_CHARACTER_PATTERN, encodePathCharacter),
  )

  if (isReservedDeviceName(encoded)) encoded = `%${encoded}`

  return encoded
}

/**
 * Get the generated file path of a stubbed module
 *
 * The mapping is deterministic: the module id is appended to
 * `TEST_MODULES_DIR`, and a `.js` extension is added when the id does not
 * already end with `.js`. Characters that are unsafe in file names (such as `:`
 * and `\`) and trailing dots or spaces are percent-encoded deterministically,
 * reserved Windows device names are prefixed with `%`, and `.`/`..` segments
 * are encoded, so every id maps to the same safe path on every platform. For
 * example, `@temp/revealjs/index.js` is stored at
 * `<dir>/@temp/revealjs/index.js`, `@internal/noticeOptions` at
 * `<dir>/@internal/noticeOptions.js`, and `virtual:my-data` at
 * `<dir>/virtual%3Amy-data.js`.
 *
 * 获取被 stub 模块的生成文件路径
 *
 * 映射是确定性的：把模块 id 追加到 `TEST_MODULES_DIR`，当 id 不以 `.js` 结尾时补上 `.js` 扩展名。
 * 文件名中不安全的字符（如 `:`、`\`）以及结尾的点或空格会按确定规则进行百分号编码，Windows 保留设备名会添加 `%` 前缀，`.`/`..`
 * 等路径段也会被编码，因此同一 id 在所有平台上都会映射到同一个安全路径。例如 `@temp/revealjs/index.js` 存放到
 * `<dir>/@temp/revealjs/index.js`，`@internal/noticeOptions` 存放到
 * `<dir>/@internal/noticeOptions.js`，而 `virtual:my-data` 存放到
 * `<dir>/virtual%3Amy-data.js`。
 *
 * @param id - The module id / 模块 id
 * @returns The generated file path / 生成的文件路径
 */
export const getTestModuleFilePath = (id: string): string => {
  const [cleanId = ''] = id.split(/[?#]/u)
  const fileName = cleanId.endsWith('.js') ? cleanId : `${cleanId}.js`
  const pathSegments = fileName
    .split('/')
    .map((segment) => encodePathSegment(segment))

  return path.join(TEST_MODULES_DIR, ...pathSegments)
}
