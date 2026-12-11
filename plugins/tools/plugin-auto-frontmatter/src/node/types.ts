/**
 * Frontmatter data of a Markdown file
 *
 * Markdown 文件的 frontmatter 数据
 */
export type AutoFrontmatterData = Record<string, unknown>

/**
 * The context of the markdown file
 *
 * Markdown 文件的上下文
 */
export interface AutoFrontmatterContext {
  /**
   * The absolute path to the file
   *
   * 文件绝对路径
   */
  filepath: string
  /**
   * The relative path to the file
   *
   * 文件相对路径
   */
  relativePath: string
  /**
   * The markdown content of the file
   *
   * 文件 markdown 内容
   */
  content: string
}

/**
 * The function to handle the frontmatter data
 *
 * 处理 frontmatter 数据的函数
 *
 * @example
 *   function transform(data, context) {
 *     data.foo ??= 'foo'
 *     return data
 *   }
 */
export type AutoFrontmatterHandle<
  DataType extends AutoFrontmatterData = AutoFrontmatterData,
> = (
  data: DataType,
  context: AutoFrontmatterContext,
) => DataType | Promise<DataType>

/**
 * Rule that matches the files to process and handles their frontmatter
 *
 * 匹配要处理的文件并处理其 frontmatter 的规则
 */
export interface AutoFrontmatterRule {
  /**
   * File filter, matches the relative path of the file
   *
   * Uses [picomatch](https://github.com/micromatch/picomatch) for pattern
   * matching
   *
   * 文件过滤器，匹配文件的相对路径
   *
   * 使用 [picomatch](https://github.com/micromatch/picomatch) 进行模式匹配
   */
  filter: string[] | string | ((relativePath: string) => boolean)
  /**
   * The function to handle the frontmatter data
   *
   * 处理 frontmatter 数据的函数
   *
   * @example
   *   ;({
   *     handle: (data, context) => {
   *       data.foo ??= 'foo'
   *       return data
   *     },
   *   })
   */
  handle: AutoFrontmatterHandle
}

/**
 * Options of the auto frontmatter plugin
 *
 * A single handler applies to every Markdown file, while a rule or an array of
 * rules only applies to the files matched by the rule filters.
 *
 * 自动 frontmatter 插件的选项
 *
 * 单个处理函数会应用于所有 Markdown 文件，而单条规则或规则数组只会应用于被规则过滤器匹配的文件。
 */
export type AutoFrontmatterPluginOptions =
  | AutoFrontmatterHandle
  | AutoFrontmatterRule
  | AutoFrontmatterRule[]
