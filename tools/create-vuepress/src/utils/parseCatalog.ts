/**
 * Version range of a dependency in the `catalog` field
 *
 * `pnpm-workspace.yaml` 中 `catalog` 字段的依赖版本范围
 */
export type Catalog = Record<string, string>

const CATALOG_HEADER_REG = /^catalog:\s*(?:#.*)?$/u
const CATALOG_ENTRY_REG =
  /^\s+(?:'(?<singleQuotedKey>[^']+)'|"(?<doubleQuotedKey>[^"]+)"|(?<plainKey>[^:\s][^:]*?)):\s*(?<value>.+)$/u
const COMMENT_REG = /\s+#.*$/u

const unquote = (value: string): string =>
  value.length > 1 &&
  ((value.startsWith("'") && value.endsWith("'")) ||
    (value.startsWith('"') && value.endsWith('"')))
    ? value.slice(1, -1)
    : value

/**
 * Parse the `catalog` field of a `pnpm-workspace.yaml`
 *
 * Only the top-level `catalog` block is read, which is the field pnpm uses to
 * resolve the `catalog:` protocol of the dependencies of a workspace package.
 *
 * 解析 `pnpm-workspace.yaml` 的 `catalog` 字段
 *
 * 只读取顶层的 `catalog` 块，即 pnpm 用来解析工作区包的 `catalog:` 依赖协议的字段。
 *
 * @param content - Content of `pnpm-workspace.yaml` / `pnpm-workspace.yaml` 的内容
 * @returns Version range of each catalog entry / 每个 catalog 条目的版本范围
 */
export const parseCatalog = (content: string): Catalog => {
  const catalog: Catalog = {}
  let inCatalog = false

  for (const line of content.split(/\r?\n/u)) {
    if (!inCatalog) {
      if (CATALOG_HEADER_REG.test(line)) inCatalog = true
      continue
    }

    // A non-indented line starts a new top-level field,
    // which ends the catalog block
    if (line.trim() !== '' && !/^\s/u.test(line)) {
      inCatalog = false
      continue
    }

    const {
      singleQuotedKey,
      doubleQuotedKey,
      plainKey,
      value: rawValue,
    } = CATALOG_ENTRY_REG.exec(line)?.groups ?? {}

    const name = singleQuotedKey || doubleQuotedKey || plainKey
    if (!name || !rawValue) continue

    const value = unquote(rawValue.replace(COMMENT_REG, '').trim())

    if (value) catalog[name] = value
  }

  return catalog
}
