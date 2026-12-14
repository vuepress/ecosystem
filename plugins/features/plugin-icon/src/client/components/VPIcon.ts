import { isLinkAbsolute, isLinkHttp, keys } from '@vuepress/helper/client'
import type { CSSProperties, PropType, VNode } from 'vue'
import { computed, defineComponent, h } from 'vue'
import { withBase } from 'vuepress/client'

import {
  appendFontawesomePrefix,
  getFontAwesomeClassStyle,
  normalizeFontAwesomeFamily,
} from '../../shared/index.js'
import type { IconType } from '../../shared/index.js'

import '../styles/vp-icon.scss'

/**
 * Get the classes of a FontAwesome icon
 *
 * 获取 FontAwesome 图标的类名
 *
 * The family may be given before the icon name, e.g. `solid:house`, or as a
 * class among the icon classes, e.g. `fab fa-github`. The solid family is only
 * added when the icon does not declare one.
 *
 * 字体族可以写在图标名称之前，例如 `solid:house`，也可以作为类名写在其中，例如 `fab
 * fa-github`。仅当图标未声明字体族时才添加实心字体族。
 *
 * @param icon - Icon classes / 图标类名
 * @returns Icon classes with the family / 包含字体族的图标类名
 */
const getFontAwesomeClasses = (icon: string): string[] => {
  const [family, ...rest] = icon.includes(':') ? icon.split(':', 2) : ['', icon]

  // the colon form is used as written, spaces are not supported there
  if (family) {
    return [
      normalizeFontAwesomeFamily(family),
      ...rest
        .join(' ')
        .split(' ')
        .map((token) => appendFontawesomePrefix(token)),
    ]
  }

  let familyClass = ''
  const classes: string[] = []

  for (const token of icon.split(/\s+/u)) {
    // `fa` is the base class of the legacy syntax, e.g. `fa fa-house`
    if (!token || token === 'fa') continue

    // the family may also be given as a class, e.g. `fab fa-github`
    if (getFontAwesomeClassStyle(token)) {
      familyClass ||= appendFontawesomePrefix(token)
      continue
    }

    classes.push(appendFontawesomePrefix(token))
  }

  return [familyClass || 'fas', ...classes]
}

/**
 * Icon component
 *
 * 图标组件
 *
 * Render a FontAwesome, Iconify or Iconfont icon, or the icon image of the
 * given link.
 *
 * 渲染 FontAwesome、Iconify 或 Iconfont 图标，或渲染给定链接的图标图片。
 */
export const VPIcon = defineComponent({
  name: 'VPIcon',

  props: {
    /**
     * Icon type
     *
     * 图标类型
     *
     * @default 'unknown'
     */
    type: {
      type: String as PropType<IconType>,
      default: 'unknown',
    },

    /**
     * Icon prefix
     *
     * 图标前缀
     */
    prefix: String,

    /**
     * Icon class
     *
     * 图标类名
     */
    icon: String,

    /**
     * Icon color
     *
     * 图标颜色
     */
    color: String,

    /**
     * Icon size
     *
     * 图标大小
     */
    size: [String, Number],

    /**
     * Icon vertical align
     *
     * 图标垂直对齐方式
     */
    verticalAlign: String,

    /**
     * Icon sizing
     *
     * 图标尺寸
     *
     * @default 'height'
     */
    sizing: {
      type: String as PropType<'both' | 'height' | undefined>,
      default: 'height',
    },
  },

  setup(props) {
    const imageLink = computed(() =>
      props.icon
        ? isLinkHttp(props.icon)
          ? props.icon
          : isLinkAbsolute(props.icon)
            ? withBase(props.icon)
            : null
        : null,
    )

    const attrs = computed(() => {
      const styleObject: CSSProperties = {}
      const { type, verticalAlign, size, sizing } = props
      const attrsObject: Record<string, unknown> = {
        sizing,
      }

      if (props.color) styleObject.color = props.color
      if (size) {
        styleObject['--icon-size'] = Number.isNaN(Number(size))
          ? size
          : `${size}px`
      }
      if (verticalAlign) styleObject['--icon-vertical-align'] = verticalAlign

      if (type === 'iconify') {
        if (sizing === 'both') attrsObject.width = props.size || '1em'

        attrsObject.height = props.size || '1em'
      }

      // FontAwesome renders icons on a 1.25em wide canvas and centers the glyph
      // inside it, the box must be widened to hold the whole canvas.
      // images and other icon types use the square 1em box
      if (!imageLink.value && type === 'fontawesome' && sizing === 'both') {
        styleObject['--icon-width'] = '1.25em'
        styleObject['--fa-width'] = '1.25em'
      }

      if (keys(styleObject).length > 0) attrsObject.style = styleObject

      return attrsObject
    })

    return (): VNode | null => {
      const { type, icon, prefix = '' } = props

      if (!icon) return null

      if (imageLink.value) {
        return h('img', {
          'class': 'vp-icon',
          'src': imageLink.value,
          'alt': '',
          'aria-hidden': 'true',
          'no-view': '',
          ...attrs.value,
        })
      }

      if (type === 'iconify') {
        return h('iconify-icon', {
          key: icon,
          class: 'vp-icon',
          // if a icon set is provided, do not add prefix
          icon: icon.includes(':') ? icon : `${prefix}${icon}`,
          ...attrs.value,
        })
      }

      if (type === 'fontawesome') {
        return h('i', {
          key: icon,
          class: ['vp-icon', ...getFontAwesomeClasses(icon)],
          ...attrs.value,
        })
      }

      return h('i', {
        key: icon,
        class: [
          'vp-icon',
          // if multiple classes are provided, do not add prefix
          icon.includes(' ') ? icon : `${prefix}${icon}`,
        ],
        ...attrs.value,
      })
    }
  },
})
