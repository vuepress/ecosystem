import type { ExactLocaleConfig } from '@vuepress/helper/client'
import {
  endsWith,
  ensureEndingSlash,
  ensureLeadingSlash,
  entries,
  isNumber,
  isPlainObject,
  isString,
  keys,
  startsWith,
  useLocale,
} from '@vuepress/helper/client'
import type { VNode } from 'vue'
import { computed, defineComponent, h } from 'vue'
import { RouteLink, useData } from 'vuepress/client'

import type { CatalogPluginLocaleData } from '../../shared/index.js'
import type { CatalogInfo } from '../helpers/index.js'
import { useCatalogInfoGetter } from '../helpers/index.js'

import '../styles/catalog.scss'

declare const __CATALOG_LOCALES__: ExactLocaleConfig<CatalogPluginLocaleData>

/**
 * Catalog component props
 *
 * 目录组件属性
 */
export interface CatalogProps {
  /**
   * Catalog Base
   *
   * 目录的基础路径
   *
   * @default current route base
   */
  base?: string

  /**
   * Max level of catalog
   *
   * Only 1,2,3 are supported
   *
   * Catalog 的最大层级
   *
   * 目前仅支持 1,2,3
   *
   * @default 3
   */
  level?: 1 | 2 | 3

  /**
   * Whether to show index for catalog
   *
   * 目录是否显示索引
   *
   * @default false
   */
  index?: boolean

  /**
   * Whether to hide catalog title
   *
   * 是否隐藏目录标题
   *
   * @default false
   */
  hideHeading?: boolean
}

interface CatalogData extends CatalogInfo {
  level: number
  base: string
  path: string
  children?: CatalogData[]
}

/**
 * Get the sort group index of a catalog order
 *
 * Positive orders come first, then pages without an order, then negative
 * orders.
 *
 * 获取目录顺序的排序分组序号
 *
 * 正数顺序在前，其次是不带顺序的页面，最后是负数顺序。
 *
 * @param order - Catalog order / 目录顺序
 * @returns Group index / 分组序号
 */
const getOrderGroup = (order: number | undefined): number => {
  if (!isNumber(order) || order === 0) return 1

  return order > 0 ? 0 : 2
}

/**
 * Get a unique anchor id for a catalog item
 *
 * The id is derived from the page path, because different pages may share the
 * same title.
 *
 * 获取目录项的唯一锚点 id
 *
 * Id 基于页面路径生成，因为不同页面可能有相同的标题。
 *
 * @param path - Catalog item path / 目录项路径
 * @param usedIds - Registered anchor ids, used to avoid collisions / 已注册的锚点
 *   id，用于避免冲突
 * @returns Anchor id / 锚点 id
 */
const getCatalogAnchorId = (path: string, usedIds: Set<string>): string => {
  const slug = path
    .replace(/\.html$/u, '')
    .replaceAll(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replaceAll(/^-+|-+$/gu, '')

  const baseId = `catalog-${slug || 'index'}`
  let id = baseId
  let index = 1

  // The suffixed id itself may collide with the slug of another path, so keep
  // probing until an unused id is found.
  while (usedIds.has(id)) {
    index += 1
    id = `${baseId}-${index}`
  }

  usedIds.add(id)

  return id
}

export default defineComponent({
  name: 'Catalog',

  props: {
    /**
     * Catalog Base
     *
     * 目录的基础路径
     *
     * @default current route base
     */
    base: String,

    /**
     * Max level of catalog
     *
     * Only 1,2,3 are supported
     *
     * Catalog 的最大层级
     *
     * 目前仅支持 1,2,3
     *
     * @default 3
     */
    level: {
      type: Number,
      default: 3,
    },

    /**
     * Whether to show index for catalog
     *
     * 目录是否显示索引
     *
     * @default false
     */
    index: Boolean,

    /**
     * Whether to hide catalog title
     *
     * 是否隐藏目录标题
     *
     * @default false
     */
    hideHeading: Boolean,
  },

  setup(props) {
    const { page, routes, site } = useData()
    const catalogInfoGetter = useCatalogInfoGetter()
    const locale = useLocale(__CATALOG_LOCALES__)

    const getCatalogData = (): CatalogData[] =>
      entries(routes.value)
        .map(([path, { meta }]) => {
          const info = catalogInfoGetter(meta)

          if (!info) return null

          const level = path.split('/').length

          return Object.assign(
            {
              level: endsWith(path, `/`) ? level - 2 : level - 1,
              base: path.replace(/\/[^/]+\/?$/u, '/'),
              path,
            },
            info,
          )
        })
        .filter(
          (item): item is CatalogData =>
            isPlainObject(item) && isString(item.title),
        )

    // The routes are replaced as a whole when they change (e.g. by HMR), so the
    // catalog info is derived from them instead of being read once.
    const catalogInfo = computed(getCatalogData)

    const catalogData = computed(() => {
      const basePath = props.base
        ? ensureLeadingSlash(ensureEndingSlash(props.base))
        : page.value.path.replace(/\/[^/]+$/u, '/')
      const baseDepth = basePath.split('/').length - 2
      // The locale roots only take part in the filter of a site-wide catalog, so
      // they are resolved once per evaluation instead of once per route.
      const otherLocales =
        basePath === '/'
          ? keys(site.value.locales).filter((item) => item !== '/')
          : []

      const catalogItems = catalogInfo.value
        .filter(({ level, path }) => {
          // filter those under current base
          if (!startsWith(path, basePath) || path === basePath) return false

          // exclude 404 page and other locales
          if (
            basePath === '/' &&
            (path === '/404.html' ||
              otherLocales.some((localePath) => startsWith(path, localePath)))
          )
            return false

          return (
            // level is less than or equal to max level
            level - baseDepth <= props.level
          )
        })
        .sort(
          (
            { title: titleA, level: levelA, order: orderA },
            { title: titleB, level: levelB, order: orderB },
          ) => {
            const level = levelA - levelB

            if (level) return level

            // positive orders come first, then pages without an order, then
            // negative orders
            const group = getOrderGroup(orderA) - getOrderGroup(orderB)

            if (group) return group

            // within the same group, orders are sorted ascending, and pages
            // without an order are sorted by title
            if (isNumber(orderA) && isNumber(orderB) && orderA !== orderB)
              return orderA - orderB

            return titleA.localeCompare(titleB)
          },
        )

      const result: CatalogData[] = []
      // Index the inserted items by path, so a parent is found without scanning
      // the tree that is being built on every insertion. The two maps keep the
      // lookup of a parent and of a grand parent separate.
      const topLevelByPath = new Map<string, CatalogData>()
      const childByPath = new Map<string, CatalogData>()

      for (const info of catalogItems) {
        // Build the tree from a fresh copy, so the cached catalog info is
        // never mutated and the children do not accumulate on every run.
        const item: CatalogData = { ...info }
        const { base, level } = item

        switch (level - baseDepth) {
          case 1: {
            result.push(item)
            topLevelByPath.set(item.path, item)
            break
          }

          case 2: {
            const parent = topLevelByPath.get(base)

            // the parent is only indexed once it is part of the tree, so a child
            // whose parent was skipped is skipped as well
            if (parent) {
              ;(parent.children ??= []).push(item)
              childByPath.set(item.path, item)
            }

            break
          }

          default: {
            // a child is only indexed when its own parent was, and the base of a
            // grand child is the path of the child it belongs to
            const parent = childByPath.get(base)

            if (parent) (parent.children ??= []).push(item)
          }
        }
      }

      return result
    })

    return (): VNode => {
      const isDeep = catalogData.value.some((item) => item.children)
      const usedAnchorIds = new Set<string>()
      const anchorIds = new Map<string, string>()

      const collectAnchorIds = (items: CatalogData[]): void => {
        for (const { path, children = [] } of items) {
          anchorIds.set(path, getCatalogAnchorId(path, usedAnchorIds))
          collectAnchorIds(children)
        }
      }

      collectAnchorIds(catalogData.value)

      return h('div', { class: ['vp-catalog', { index: props.index }] }, [
        props.hideHeading
          ? null
          : h('h2', { class: 'vp-catalog-main-title' }, locale.value.title),
        catalogData.value.length > 0
          ? h(
              props.index ? 'ol' : 'ul',
              { class: ['vp-catalog-list', { deep: isDeep }] },
              catalogData.value.map(
                ({ children = [], title, path, content }) => {
                  const childLink = h(
                    RouteLink,
                    { class: 'vp-catalog-title', to: path },
                    () => (content ? h(content) : title),
                  )

                  return h(
                    'li',
                    { class: 'vp-catalog-item' },
                    isDeep
                      ? [
                          h(
                            'h3',
                            {
                              id: anchorIds.get(path),
                              class: [
                                'vp-catalog-child-title',
                                { 'has-children': children.length },
                              ],
                            },
                            [
                              h('a', {
                                'href': `#${anchorIds.get(path)}`,
                                'class': 'vp-catalog-header-anchor',
                                'aria-hidden': true,
                              }),
                              childLink,
                            ],
                          ),
                          children.length > 0
                            ? h(
                                props.index ? 'ol' : 'ul',
                                { class: 'vp-child-catalogs' },
                                children.map(
                                  ({
                                    children: grandChildren = [],
                                    content: childContent,
                                    path: childPath,
                                    title: childTitle,
                                  }) =>
                                    h('li', { class: 'vp-child-catalog' }, [
                                      h(
                                        'div',
                                        {
                                          id: anchorIds.get(childPath),
                                          class: [
                                            'vp-catalog-sub-title',
                                            {
                                              'has-children':
                                                grandChildren.length,
                                            },
                                          ],
                                        },
                                        [
                                          h('a', {
                                            'href': `#${anchorIds.get(childPath)}`,
                                            'class': 'vp-catalog-header-anchor',
                                            'aria-hidden': true,
                                          }),
                                          h(
                                            RouteLink,
                                            {
                                              class: 'vp-catalog-title',
                                              to: childPath,
                                            },
                                            () =>
                                              childContent
                                                ? h(childContent)
                                                : childTitle,
                                          ),
                                        ],
                                      ),
                                      grandChildren.length > 0
                                        ? h(
                                            props.index ? 'ol' : 'div',
                                            {
                                              class: props.index
                                                ? 'vp-sub-catalogs'
                                                : 'vp-sub-catalogs-wrapper',
                                            },
                                            grandChildren.map(
                                              ({
                                                content: grandChildContent,
                                                path: grandChildPath,
                                                title: grandChildTitle,
                                              }) =>
                                                props.index
                                                  ? h(
                                                      'li',
                                                      {
                                                        class: 'vp-sub-catalog',
                                                      },
                                                      h(
                                                        RouteLink,
                                                        { to: grandChildPath },
                                                        () =>
                                                          grandChildContent
                                                            ? h(
                                                                grandChildContent,
                                                              )
                                                            : grandChildTitle,
                                                      ),
                                                    )
                                                  : h(
                                                      RouteLink,
                                                      {
                                                        class:
                                                          'vp-sub-catalog-link',
                                                        to: grandChildPath,
                                                      },
                                                      () =>
                                                        grandChildContent
                                                          ? h(grandChildContent)
                                                          : grandChildTitle,
                                                    ),
                                            ),
                                          )
                                        : null,
                                    ]),
                                ),
                              )
                            : null,
                        ]
                      : h(
                          'div',
                          { class: 'vp-catalog-child-title' },
                          childLink,
                        ),
                  )
                },
              ),
            )
          : h('p', { class: 'vp-empty-catalog' }, locale.value.empty),
      ])
    }
  },
})
