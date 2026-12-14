import { isString } from '@vuepress/helper/client'
import type { App, Component, InjectionKey } from 'vue'
import { inject } from 'vue'

/**
 * Catalog info of a page
 *
 * 页面的目录信息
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
 * Getter of the catalog info of a page
 *
 * 页面目录信息的获取器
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
 *   import { defineCatalogInfoGetter } from '@vuepress/plugin-catalog/client'
 *
 *   defineCatalogInfoGetter((meta) =>
 *     typeof meta.title === 'string' ? { title: meta.title } : null,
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
 * @example
 *   import { useCatalogInfoGetter } from '@vuepress/plugin-catalog/client'
 *
 *   const getCatalogInfo = useCatalogInfoGetter()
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
 * @example
 *   import { injectCatalogInfoGetter } from '@vuepress/plugin-catalog/client'
 *
 *   injectCatalogInfoGetter(app)
 *
 * @param app - Vue app instance / Vue 应用实例
 */
export const injectCatalogInfoGetter = (app: App): void => {
  app.provide(catalogInfoSymbol, catalogGetter)
}
