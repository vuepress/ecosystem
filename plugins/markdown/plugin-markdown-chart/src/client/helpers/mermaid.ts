import type { MermaidOptions } from '../typings/index.js'

let mermaidOptions: MermaidOptions = {}

/**
 * Define the Mermaid options, usually called in the client config file
 *
 * 定义 Mermaid 配置，通常在客户端配置文件中调用
 *
 * @example
 *   import { defineMermaidConfig } from '@vuepress/plugin-markdown-chart/client'
 *
 *   defineMermaidConfig({ themeVariables: { primaryColor: '#3eaf7c' } })
 *
 * @param options - Mermaid options / Mermaid 配置
 */
export const defineMermaidConfig = (options: MermaidOptions): void => {
  mermaidOptions = options
}

/**
 * @returns Mermaid options defined by user / 用户定义的 Mermaid 配置
 * @internal
 */
export const useMermaidOptions = (): MermaidOptions => mermaidOptions
