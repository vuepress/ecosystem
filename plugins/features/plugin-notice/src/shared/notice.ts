/**
 * Action of a notice
 *
 * 通知的操作
 */
export interface NoticeActionOption {
  /**
   * Action text
   *
   * 操作文字
   */
  text: string

  /**
   * Action link
   *
   * 操作链接
   */
  link?: string

  /**
   * Action type
   *
   * 操作类型
   *
   * @default 'default'
   */
  type?: 'default' | 'primary'
}

/**
 * Fields of a notice shared by every match type
 *
 * 所有匹配类型共享的通知字段
 */
export interface NoticeItemOptions {
  /**
   * Notice title
   *
   * 通知标题
   */
  title: string

  /**
   * Notice content type
   *
   * 通知内容类型
   *
   * @default 'html'
   */
  contentType?: 'html' | 'markdown'

  /**
   * Notice content file absolute path, file format should be `.md` or `.html`.
   * Prioritize using the file content as `content`.
   *
   * 通知内容文件绝对路径, 文件格式支持 `.md` 或 `.html`。 优先使用文件内容作为 `content`。
   *
   * @example
   *   '/path/to/notice.md'
   */
  contentFile?: string

  /**
   * Notice content
   *
   * 通知内容
   */
  content?: string

  /**
   * Notice key
   *
   * 通知键值
   *
   * Used to identify and store the notice status
   *
   * 用于标识和存储通知的状态
   */
  key?: string

  /**
   * Whether show notice only once or show it in every visit
   *
   * 是否只显示一次通知
   *
   * @default false
   */
  showOnce?: boolean

  /**
   * Whether the notice shall be confirmed
   *
   * 通知是否需要确认
   *
   * @default false
   */
  confirm?: boolean

  /**
   * Whether the notice should appear fullscreen
   *
   * 通知是否应该全屏显示
   *
   * @default false
   */
  fullscreen?: boolean

  /**
   * Notice actions
   *
   * 通知操作
   */
  actions?: NoticeActionOption[]
}

/**
 * Notice that matches the pages by path prefix
 *
 * 按路径前缀匹配页面的通知
 */
export interface NoticePathOptions extends NoticeItemOptions {
  /**
   * Path prefix to match
   *
   * 路径前缀匹配
   */
  path: string
}

/**
 * Notice that matches the pages by a regular expression
 *
 * 按正则表达式匹配页面的通知
 */
export interface NoticeMatchOptions extends NoticeItemOptions {
  /**
   * A regexp matching notice path
   *
   * 匹配通知路径的正则表达式
   */
  match: RegExp
}

/**
 * Notice configuration
 *
 * 通知配置
 */
export type NoticeOptions = NoticeMatchOptions | NoticePathOptions
/**
 * Notice options serialized onto the page attribute
 *
 * 序列化到页面属性上的通知选项
 */
export type NoticeAttrOptions =
  | (Omit<
      NoticeMatchOptions,
      'contentFile' | 'contentType' | 'key' | 'match'
    > & {
      noticeKey?: string
      match: string
      matchFlags: string
    })
  | (Omit<NoticePathOptions, 'contentFile' | 'contentType' | 'key'> & {
      noticeKey?: string
    })
