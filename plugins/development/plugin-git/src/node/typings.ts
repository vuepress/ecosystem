import type { CoAuthorInfo, SubmoduleInfo } from '../shared/index.js'

/**
 * Raw commit information of a file
 *
 * 文件的原始提交信息
 */
export interface RawCommit {
  /**
   * File path
   *
   * 文件路径
   */
  filepath: string
  /**
   * Commit hash
   *
   * 提交哈希
   */
  hash: string
  /**
   * Unix timestamp in milliseconds
   *
   * Unix 时间戳，单位毫秒
   */
  time: number
  /**
   * Commit message
   *
   * 提交信息
   */
  message: string
  /**
   * Commit message body
   *
   * 提交信息的正文
   */
  body: string
  /**
   * Commit refs
   *
   * 提交的引用
   */
  refs: string
  /**
   * Commit author name
   *
   * 提交作者名称
   */
  author: string
  /**
   * Commit author email
   *
   * 提交作者邮箱
   */
  email: string

  /**
   * The co-authors of the commit
   *
   * 提交的协同作者
   */
  coAuthors: CoAuthorInfo[]

  /**
   * Information about the submodule if the commit is related to a submodule
   * update, otherwise null.
   *
   * 提交与子模块更新相关时的子模块信息，否则为 null。
   */
  submodule: SubmoduleInfo | null
}

/**
 * Raw commits merged by hash
 *
 * 按哈希值合并后的原始提交信息
 */
export interface MergedRawCommit extends Omit<RawCommit, 'filepath'> {
  /**
   * File paths of the commit
   *
   * 提交涉及的文件路径
   */
  filepaths: string[]
}
