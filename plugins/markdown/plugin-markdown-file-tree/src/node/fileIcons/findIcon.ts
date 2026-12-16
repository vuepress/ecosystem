import { defaultFile, defaultFolder } from './generated/defaults.js'
import { extensions as generatedExtensions } from './generated/extensions.js'
import { files as generatedFiles } from './generated/files.js'
import { folders as generatedFolders } from './generated/folders.js'
import {
  extensions as overlayExtensions,
  files as overlayFiles,
  folders as overlayFolders,
} from './overlay.js'
import type { IconMap } from './types.js'

/**
 * Resolve an icon from the hand written patches before the generated lookup
 *
 * The patches win, so that a patch is never lost when the table is regenerated.
 * Ownership is checked so that a name matching an `Object.prototype` property
 * is not resolved to a prototype member.
 *
 * 优先从人工补丁解析图标，再回退到生成的查询表
 *
 * 补丁的优先级更高，因此重新生成表时补丁不会丢失。查询时会检查键是否自属， 避免与 `Object.prototype` 属性同名的名称被解析为原型成员。
 *
 * @param lookup - Generated lookup / 生成的查询表
 * @param overlay - Hand written patches / 人工补丁
 * @param key - Lookup key / 查询键
 * @returns The icon name, or `undefined` when there is no match / 图标名称，没有匹配时返回
 *   `undefined`
 */
const lookupIcon = (
  lookup: Map<string, string>,
  overlay: IconMap,
  key: string,
): string | undefined =>
  Object.hasOwn(overlay, key) ? overlay[key] : lookup.get(key)

/**
 * Resolve the icon of a file from its extension
 *
 * The longest extension wins, so that `index.spec.ts` is resolved by `spec.ts`
 * before `ts`.
 *
 * 从文件的扩展名解析文件的图标
 *
 * 最长匹配优先，因此 `index.spec.ts` 会先用 `spec.ts` 解析，而不是 `ts`。
 *
 * @example
 *   getFileIconByExtension('index.spec.ts') // 'vscode-icons:file-type-testts'
 *
 * @param fileName - File name / 文件名称
 * @returns The icon name, or `null` when there is no match / 图标名称，没有匹配时返回
 *   `null`
 */
export const getFileIconByExtension = (fileName: string): string | null => {
  const segments = fileName.toLowerCase().split('.')

  for (let index = 1; index < segments.length; index++) {
    const icon = lookupIcon(
      generatedExtensions,
      overlayExtensions,
      segments.slice(index).join('.'),
    )

    if (icon) return icon
  }

  return null
}

/**
 * Resolve the icon of a file or a folder
 *
 * A file is resolved by its full name first, then by its extension.
 *
 * 解析文件或文件夹的图标
 *
 * 文件会先用完整名称解析，再用扩展名解析。
 *
 * @example
 *   getFileIcon('src', 'folder') // 'vscode-icons:folder-type-src'
 *   getFileIcon('src/main.ts') // 'vscode-icons:file-type-typescript'
 *
 * @default type 'file'
 * @param fileName - Name of the file or the folder / 文件或文件夹的名称
 * @param type - Type of the node / 节点类型
 * @returns The icon name / 图标名称
 */
export const getFileIcon = (
  fileName: string,
  type: 'file' | 'folder' = 'file',
): string => {
  // Only the name of the file matters, its directories do not
  const name = fileName.slice(fileName.lastIndexOf('/') + 1).toLowerCase()

  if (type === 'folder')
    return lookupIcon(generatedFolders, overlayFolders, name) ?? defaultFolder

  return (
    lookupIcon(generatedFiles, overlayFiles, name) ??
    getFileIconByExtension(name) ??
    defaultFile
  )
}
