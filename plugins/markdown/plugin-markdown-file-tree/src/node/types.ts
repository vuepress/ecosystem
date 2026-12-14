/**
 * A node of the parsed file tree
 *
 * 解析后的文件树节点
 */
export interface FileTreeNode extends FileTreeNodeProps {
  /**
   * Nesting depth of the node, starting at `0` for top-level items
   *
   * 节点的嵌套深度，顶层项从 `0` 开始
   */
  level: number
  /**
   * Child nodes of the node
   *
   * 节点的子节点
   */
  children: FileTreeNode[]
}

/**
 * Attributes of a file tree node parsed from a list item
 *
 * 从列表项解析出的文件树节点属性
 */
export interface FileTreeNodeProps {
  /**
   * Name of the file or folder
   *
   * 文件或文件夹的名称
   */
  filename: string
  /**
   * Comment of the node, including the leading `#`
   *
   * 节点的注释，包含开头的 `#`
   */
  comment?: string
  /**
   * Whether the file name is wrapped in `**` to mark it as focused
   *
   * 文件名是否被 `**` 包裹以高亮显示
   */
  focus?: boolean
  /**
   * Whether the folder is expanded. Folders are expanded unless their name ends
   * with `/`
   *
   * 文件夹是否展开，名称不以 `/` 结尾的文件夹默认展开
   */
  expanded?: boolean
  /**
   * Type of the node: `file` or `folder`
   *
   * 节点的类型：`file` 或 `folder`
   */
  type: 'file' | 'folder'
  /**
   * Change type of the node, set by the `++` or `--` prefix
   *
   * 节点的变更类型，由 `++` 或 `--` 前缀设置
   */
  diff?: 'add' | 'remove'
  /**
   * Nesting depth of the node
   *
   * 节点的嵌套深度
   */
  level?: number
}
