import { isLinkAbsolute, isLinkHttp, startsWith } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { VNode } from 'vue'
import { Transition, computed, defineComponent, h, onMounted, ref } from 'vue'
import { useRoutePath, useRouter } from 'vuepress/client'

import { useNoticeOptions } from '../composables/index.js'
import { CloseIcon } from './CloseIcon.js'

import '@vuepress/helper/transition/fade-in-scale-up.css'
import '@vuepress/helper/transition/fade-in.css'
import '../styles/notice.scss'

export const Notice = defineComponent({
  name: 'Notice',

  setup() {
    const router = useRouter()
    const routePath = useRoutePath()
    const noticeOptions = useNoticeOptions()

    const isVisible = ref(false)

    const matchedConfig = computed(() => {
      const option = noticeOptions.value.find((item) =>
        'match' in item
          ? new RegExp(item.match, item.matchFlags).test(routePath.value)
          : startsWith(routePath.value, item.path),
      )

      if (!option) return null

      const {
        noticeKey,
        actions = [],
        // oxlint-disable-next-line typescript/no-useless-default-assignment
        title = '',
        content = '',
        ...rest
      } = option

      return {
        ...rest,
        actions,
        title,
        content,
        key: noticeKey ? `notice-${noticeKey}` : `notice:${title}${content}`,
      }
    })

    const closeModal = (): void => {
      isVisible.value = false

      if (matchedConfig.value) {
        ;(matchedConfig.value.showOnce ? localStorage : sessionStorage).setItem(
          matchedConfig.value.key,
          'true',
        )
      }
    }

    const footerAction = (link?: string): void => {
      if (link) {
        if (isLinkAbsolute(link)) void router.push(link)
        else if (isLinkHttp(link))
          window.open(link, '_blank', 'noopener,noreferrer')
      }

      closeModal()
    }

    onMounted(() => {
      watchImmediate(matchedConfig, () => {
        if (matchedConfig.value) {
          const hasBeenClosed = (
            matchedConfig.value.showOnce ? localStorage : sessionStorage
          ).getItem(matchedConfig.value.key)

          isVisible.value = !hasBeenClosed
        }
      })
    })

    return (): VNode | VNode[] => [
      // The mask only fades, so that it always covers the whole viewport
      h(Transition, { name: 'fade-in' }, () =>
        matchedConfig.value?.fullscreen && isVisible.value
          ? h('div', {
              class: 'vp-notice-mask',
              onClick: () => {
                if (!matchedConfig.value!.confirm) closeModal()
              },
            })
          : null,
      ),
      // The notice pops out on open and pops in on close
      h(Transition, { name: 'fade-in-scale-up' }, () =>
        matchedConfig.value && isVisible.value
          ? h(
              'div',
              {
                class: [
                  'vp-notice-wrapper',
                  { fullscreen: matchedConfig.value.fullscreen },
                ],
              },
              [
                h('header', { class: 'vp-notice-title' }, [
                  matchedConfig.value.confirm
                    ? null
                    : h(CloseIcon, { onClick: closeModal }),
                  h('span', { innerHTML: matchedConfig.value.title }),
                ]),
                h('div', {
                  class: 'vp-notice-content',
                  innerHTML: matchedConfig.value.content,
                }),
                h(
                  'div',
                  { class: 'vp-notice-footer' },
                  matchedConfig.value.actions.map(({ text, link, type = '' }) =>
                    h('button', {
                      type: 'button',
                      class: ['vp-notice-footer-action', type],
                      onClick: () => {
                        footerAction(link)
                      },
                      innerHTML: text,
                    }),
                  ),
                ),
              ],
            )
          : null,
      ),
    ]
  },
})
