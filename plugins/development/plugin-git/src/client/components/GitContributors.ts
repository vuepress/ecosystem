import type { DefineComponent, FunctionalComponent, VNode } from 'vue'
import { defineComponent, h } from 'vue'

import type { GitContributorInfo } from '../../shared/index.js'
import { useContributors, useGitLocale } from '../composables/index.js'
import { VPHeader } from './VPHeader.js'

import '../styles/contributors.scss'

/**
 * Contributor component
 *
 * 贡献者组件
 *
 * @returns The rendered contributor vnode / 渲染后的贡献者虚拟节点
 */
export const GitContributor: FunctionalComponent<GitContributorInfo> = ({
  name,
  url,
  avatar,
}) =>
  h(
    url ? 'a' : 'span',
    {
      href: url,
      target: '_blank',
      rel: 'noreferrer',
      class: 'vp-contributor',
    },
    [
      avatar
        ? h('img', { src: avatar, alt: '', class: 'vp-contributor-avatar' })
        : null,
      h('span', { class: 'vp-contributor-name' }, name),
    ],
  )

/**
 * Contributors component props
 *
 * 贡献者列表组件的属性
 */
export interface GitContributorsProps {
  /**
   * Contributor title
   *
   * 贡献者的标题
   */
  title?: string
  /**
   * Header level of contributor title
   *
   * 贡献者标题的标题级别
   *
   * @default 2
   */
  headerLevel?: number
}

/**
 * Contributors component
 *
 * 贡献者列表组件
 */
export const GitContributors: DefineComponent<GitContributorsProps> =
  defineComponent({
    name: 'GitContributors',

    props: {
      /**
       * Contributor title
       *
       * 贡献者的标题
       */
      title: String,

      /**
       * Header level of contributor title
       *
       * 贡献者标题的标题级别
       *
       * @default 2
       */
      headerLevel: {
        type: Number,
        default: 2,
      },
    },

    setup(props) {
      const contributors = useContributors()
      const locale = useGitLocale()

      return (): VNode[] | null =>
        contributors.value.length > 0
          ? [
              h(VPHeader, {
                level: props.headerLevel,
                anchor: 'doc-contributors',
                text: props.title || locale.value.contributors,
              }),
              h(
                'div',
                { class: 'vp-contributors' },
                contributors.value.map((item) => h(GitContributor, item)),
              ),
            ]
          : null
    },
  })
