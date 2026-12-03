import type { MarkdownEnv } from 'vuepress/markdown'

import { getFileIcon } from '../fileIcons/index.js'
import { escapeAttr } from '../utils.js'

/**
 * Markdown env with the files read by the embedded code tree
 *
 * 带有嵌入代码树所读取文件的 Markdown 环境
 */
export interface CodeTreeEnv extends MarkdownEnv {
  /**
   * Files read by the embedded code tree
   *
   * 嵌入的代码树所读取的文件
   */
  codeTreeFiles?: string[]
  /**
   * File whose code block is marked as active while the code tree is rendered
   *
   * 渲染代码树时被标记为激活的文件
   */
  codeTreeActiveFile?: string
  /**
   * Stack of the active files of the enclosing code trees, used to restore the
   * active file after a nested code tree
   *
   * 外层代码树的激活文件栈，用于在嵌套代码树结束后恢复
   */
  codeTreeActiveFileStack?: (string | undefined)[]
}

/**
 * File tree node built from file paths
 *
 * 根据文件路径构建的文件树节点
 */
export interface CodeTreeFileTreeNode {
  /**
   * Full path of the file or the folder
   *
   * 文件或文件夹的完整路径
   */
  path: string
  /**
   * Children of the folder
   *
   * 文件夹的子节点
   */
  children: CodeTreeFileTreeNode[]
}

/**
 * Build a file tree from file paths
 *
 * 根据文件路径构建文件树
 *
 * @param files - File paths / 文件路径
 * @returns File tree / 文件树
 */
export const buildFileTree = (files: string[]): CodeTreeFileTreeNode[] => {
  const root: CodeTreeFileTreeNode[] = []

  for (const file of files) {
    const segments = file.split('/').filter((segment) => segment !== '')
    let nodes = root

    for (const index of segments.keys()) {
      const path = segments.slice(0, index + 1).join('/')
      let node = nodes.find((item) => item.path === path)

      if (!node) {
        node = { path, children: [] }
        nodes.push(node)
      }

      nodes = node.children
    }
  }

  return root
}

/**
 * Render file tree nodes to `VPFileTreeNode` component tags
 *
 * 将文件树节点渲染为 `VPFileTreeNode` 组件标签
 *
 * @param nodes - File tree nodes / 文件树节点
 * @param level - Nesting level of the nodes / 节点的嵌套层级
 * @param icons - Whether to resolve the icon of a node / 是否解析节点的图标
 * @returns Rendered tags / 渲染结果
 */
export const renderFileTree = (
  nodes: CodeTreeFileTreeNode[],
  level = 0,
  icons = true,
): string =>
  nodes
    .map(({ path, children }) => {
      const type = children.length ? 'folder' : 'file'
      const filename = path.split('/').pop() ?? path
      // Folders of a code tree are expanded by default
      const expanded = type === 'folder' ? ' expanded' : ''
      const icon = icons ? getFileIcon(path, type) : ''
      const iconRendered = icon ? ` icon="${escapeAttr(icon)}"` : ''

      return `<VPFileTreeNode type="${type}" filename="${escapeAttr(filename)}" filepath="${escapeAttr(path)}" :level="${level}"${expanded}${iconRendered}>${renderFileTree(children, level + 1, icons)}</VPFileTreeNode>`
    })
    .join('')

/**
 * Render attributes to a HTML attribute string
 *
 * 将属性渲染为 HTML 属性字符串
 *
 * @param attrs - Attributes / 属性
 * @returns Rendered attributes / 渲染结果
 */
export const renderAttrs = (attrs: Record<string, string>): string =>
  Object.entries(attrs)
    .filter(([, value]) => value !== '')
    .map(([name, value]) => ` ${name}="${escapeAttr(value)}"`)
    .join('')

/**
 * Normalize a height value to a CSS length
 *
 * 将高度值规范化为 CSS 长度
 *
 * @param height - Height value / 高度值
 * @returns CSS length or `null` / CSS 长度或 `null`
 */
export const normalizeHeight = (height: number | string): string | null => {
  if (typeof height === 'number') return `${height}px`

  const value = height.trim()

  if (value === '') return null

  // A bare number is treated as pixels
  return /^\d+(?:\.\d+)?$/u.test(value) ? `${value}px` : value
}

/**
 * Resolve the file whose code block is displayed by default
 *
 * Fallback to the first code block when the expected entry does not exist.
 *
 * 解析默认显示代码块的文件
 *
 * 期望的入口不存在时，回退到第一个代码块。
 *
 * @param entry - Expected entry file / 期望的入口文件
 * @param files - File paths / 文件路径
 * @returns Active file / 激活的文件
 */
export const resolveActiveFile = (entry: string, files: string[]): string =>
  entry && files.includes(entry) ? entry : (files[0] ?? '')

/**
 * Render the code tree component
 *
 * 渲染代码树组件
 *
 * @param options - Render options / 渲染选项
 * @returns Rendered component / 渲染结果
 */
export const renderCodeTree = ({
  title,
  height,
  entry,
  files,
  content = '',
  icons = true,
  autoClose = true,
}: {
  /**
   * Title of the code tree
   *
   * 代码树的标题
   */
  title: string
  /**
   * Height of the code tree
   *
   * 代码树的高度
   */
  height: number | string
  /**
   * File opened by default
   *
   * 默认打开的文件
   */
  entry: string
  /** File paths / 文件路径 */
  files: string[]
  /**
   * Rendered code blocks
   *
   * 渲染后的代码块
   */
  content?: string
  /**
   * Whether to resolve the icon of a node
   *
   * 是否解析节点的图标
   */
  icons?: boolean
  /**
   * Whether to append the closing tag
   *
   * The container syntax renders the closing tag on its own, while the embed
   * syntax renders the content inline.
   *
   * 是否追加闭合标签
   *
   * 容器语法自行渲染闭合标签，而嵌入语法则内联渲染内容。
   */
  autoClose?: boolean
}): string => {
  const fileTree = buildFileTree(files)
  const active = resolveActiveFile(entry, files)

  return `<VPCodeTree${renderAttrs({
    title,
    height: normalizeHeight(height) ?? '',
    entry: active,
  })}>${
    fileTree.length
      ? `<template #file-tree>${renderFileTree(fileTree, 0, icons)}</template>`
      : ''
  }${content}${autoClose ? '</VPCodeTree>' : ''}`
}

/**
 * Add a file to the page dependencies
 *
 * 将文件添加到页面依赖中
 *
 * @param env - Markdown env / Markdown 环境
 * @param file - Absolute path of the file / 文件的绝对路径
 */
export const addPageDependency = (env: CodeTreeEnv, file: string): void => {
  ;(env.codeTreeFiles ??= []).push(file)
}
