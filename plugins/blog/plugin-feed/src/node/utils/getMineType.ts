const IMAGE_MIME_TYPES: Record<string, string> = {
  bmp: 'image/bmp',
  gif: 'image/gif',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  svg: 'image/svg+xml',
  webp: 'image/webp',
}

/**
 * Get the MIME type of an image from its file extension
 *
 * 根据文件扩展名获取图片的 MIME 类型
 *
 * @param extension - File extension / 文件扩展名
 * @returns The MIME type, or an empty string when the extension is unknown /
 *   MIME 类型，扩展名未知时为空字符串
 */
export const getImageMineType = (extension = ''): string =>
  IMAGE_MIME_TYPES[extension.toLowerCase()] ?? ''

/**
 * Get the MIME type of an image URL
 *
 * The query string and hash of the URL are ignored.
 *
 * 获取图片 URL 的 MIME 类型
 *
 * 会忽略 URL 的查询字符串和哈希。
 *
 * @param url - Image URL / 图片 URL
 * @returns The MIME type, or an empty string when the extension is unknown /
 *   MIME 类型，扩展名未知时为空字符串
 */
export const getImageMineTypeFromUrl = (url: string): string => {
  const [path = ''] = url.split(/[?#]/u)
  const filename = path.slice(path.lastIndexOf('/') + 1)

  return getImageMineType(filename.slice(filename.lastIndexOf('.') + 1))
}
