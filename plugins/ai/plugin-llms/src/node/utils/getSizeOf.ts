import byteSize from 'byte-size'

/**
 * Get the byte size of a string in human-readable format
 *
 * The size is measured as its UTF-8 byte length.
 *
 * 获取字符串的字节大小，以易读格式表示
 *
 * 大小按其 UTF-8 字节长度计算。
 *
 * @example
 *   getSizeOf('hello') // '5 B'
 *
 * @param string - Input string to measure / 要测量的输入字符串
 * @returns Human-readable size string (e.g., `1.2 KB`) / 易读的大小字符串（例如 `1.2 KB`）
 */
export const getSizeOf = (string: string): string =>
  byteSize(new Blob([string]).size).toString()
