import { isString } from '@vuepress/helper/client'
import type { App, Component, InjectionKey } from 'vue'
import { inject } from 'vue'

/**
 * Catalog info
 *
 * 目录信息
 */
export interface CatalogInfo {
  /**
   * Catalog title
   *
   * 目录标题
   */
  title: string
  /**
   * Catalog order
   *
   * 目录顺序
   */
  order?: number
  /**
   * Catalog content
   *
   * 目录内容
   */
  content?: Component
}

/**
 * Catalog info getter
 *
 * 目录信息获取器
 */
export type CatalogInfoGetter = (
  meta: Record<string, unknown>,
) => CatalogInfo | null

let catalogGetter: CatalogInfoGetter = (meta) =>
  isString(meta.title) ? { title: meta.title } : null

const catalogInfoSymbol: InjectionKey<CatalogInfoGetter> = Symbol(
  __VUEPRESS_DEV__ ? 'catalog-info-getter' : '',
)

/**
 * Define catalog info getter
 *
 * 定义目录信息获取器
 *
 * @example
 *   defineCatalogInfoGetter((meta) =>
 *     meta.title ? { title: String(meta.title) } : null,
 *   )
 *
 * @param getter - Catalog info getter function / 目录信息获取器函数
 */
export const defineCatalogInfoGetter = (getter: CatalogInfoGetter): void => {
  catalogGetter = getter
}

/**
 * Use catalog info getter
 *
 * 使用目录信息获取器
 *
 * @returns Catalog info getter function / 目录信息获取器函数
 */
export const useCatalogInfoGetter = (): CatalogInfoGetter =>
  inject(catalogInfoSymbol)!

/**
 * Inject catalog info getter
 *
 * 注入目录信息获取器
 *
 * @param app - Vue app instance / Vue 应用实例
 */
export const injectCatalogInfoGetter = (app: App): void => {
  app.provide(catalogInfoSymbol, catalogGetter)
}
