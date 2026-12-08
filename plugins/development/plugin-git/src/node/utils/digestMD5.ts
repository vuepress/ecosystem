import { createHash } from 'node:crypto'

/**
 * Get the MD5 hex digest of a message
 *
 * 获取消息的 MD5 十六进制摘要
 *
 * @param message - The message to digest / 需要计算摘要的消息
 * @returns The MD5 hex digest / MD5 十六进制摘要
 */
export const digestMD5 = (message: string): string => {
  const hash = createHash('md5')
  hash.update(message)

  return hash.digest('hex')
}
