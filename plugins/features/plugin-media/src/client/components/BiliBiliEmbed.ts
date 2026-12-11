import { LoadingIcon } from '@vuepress/helper/client'
import type { VNode } from 'vue'
import { computed, defineComponent, h, ref } from 'vue'

import { useSize } from '../composables/index.js'
import { videoIframeAllow } from '../utils/index.js'

import '../styles/bili-bili-embed.scss'

const BILIBILI_PLAYER_LINK = 'https://player.bilibili.com/player.html'

/**
 * BiliBili embed component
 *
 * 哔哩哔哩嵌入组件
 *
 * Render the official BiliBili iframe player, which needs no extra package.
 *
 * 渲染哔哩哔哩官方的 iframe 播放器，无需额外安装依赖。
 */
export const BiliBiliEmbed = defineComponent({
  name: 'BiliBiliEmbed',

  inheritAttrs: false,

  props: {
    /**
     * BiliBili video id
     *
     * B 站视频 ID
     */
    bvid: String,

    /**
     * BiliBili video aid
     *
     * B 站视频 aid
     */
    aid: String,

    /**
     * BiliBili video cid
     *
     * B 站视频 CID
     */
    cid: String,

    /**
     * BiliBili video title
     *
     * B 站视频标题
     */
    title: {
      type: String,
      default: 'A BiliBili video',
    },

    /**
     * BiliBili video page
     *
     * B 站视频分页
     */
    page: {
      type: [String, Number],
      default: 1,
    },

    /**
     * Component width
     *
     * 组件宽度
     */
    width: {
      type: [String, Number],
      default: '100%',
    },

    /**
     * Component height
     *
     * 组件高度
     */
    height: [String, Number],

    /**
     * Component width / height ratio
     *
     * 组件长宽比
     */
    ratio: {
      type: [String, Number],
      default: 16 / 9,
    },

    /**
     * Start time in seconds
     *
     * 基于秒数的开始时间
     */
    time: {
      type: [String, Number],
      default: 0,
    },

    /**
     * Whether autoplay
     *
     * 是否自动播放
     */
    autoplay: Boolean,
  },

  setup(props, { attrs }) {
    const { el, width, height, resize } = useSize<HTMLDivElement>(props)

    const loaded = ref(false)

    const videoLink = computed(() => {
      const { aid, bvid, cid, autoplay, time, page } = props

      return aid && cid
        ? `${BILIBILI_PLAYER_LINK}?aid=${aid}&cid=${cid}&t=${time}&autoplay=${
            autoplay ? 1 : 0
          }&p=${page}`
        : bvid
          ? `${BILIBILI_PLAYER_LINK}?bvid=${bvid}&t=${time}&autoplay=${
              autoplay ? 1 : 0
            }&p=${page}`
          : null
    })

    return (): VNode =>
      h(
        'div',
        {
          ...attrs,
          ref: el,
          class: ['vp-bilibili', attrs.class],
          style: [{ width: width.value, height: height.value }, attrs.style],
        },
        videoLink.value
          ? [
              h(
                'div',
                { class: 'vp-bilibili-desc' },
                h(
                  'a',
                  { class: 'sr-only', href: videoLink.value },
                  props.title,
                ),
              ),
              h('iframe', {
                // Tip: `https://www.bilibili.com/blackboard/newplayer.html?bvid=${props.bvid}&as_wide=1&page=1` only support whitelist sites now
                src: videoLink.value,
                title: props.title,
                class: 'vp-bilibili-iframe',
                allow: videoIframeAllow,
                loading: 'lazy',
                onLoad: () => {
                  loaded.value = true
                  resize()
                },
              }),
              loaded.value
                ? null
                : h(
                    'div',
                    { class: 'vp-bilibili-loading' },
                    h(LoadingIcon, { wrapper: false }),
                  ),
            ]
          : [],
      )
  },
})
