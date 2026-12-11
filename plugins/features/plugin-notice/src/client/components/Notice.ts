import type { ExactLocaleConfig } from '@vuepress/helper/client'
import {
  isLinkAbsolute,
  isLinkHttp,
  startsWith,
  useLocale,
} from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { VNode } from 'vue'
import {
  Transition,
  computed,
  defineComponent,
  h,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  useId,
  watch,
} from 'vue'
import { useRoutePath, useRouter } from 'vuepress/client'

import type {
  NoticeAttrOptions,
  NoticePluginLocaleData,
} from '../../shared/index.js'
import { useNoticeOptions } from '../composables/index.js'
import { CloseIcon } from './CloseIcon.js'

import '@vuepress/helper/transition/fade-in-scale-up.css'
import '@vuepress/helper/transition/fade-in.css'
import '../styles/notice.scss'

declare const __NOTICE_LOCALES__: ExactLocaleConfig<NoticePluginLocaleData>

const focusableSelector =
  'button:not([disabled]):not([tabindex="-1"]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// `checkVisibility` is not available in every environment (and in the test
// DOM), where an element is considered visible instead of being dropped from
// the focus trap.
const isElementVisible = (
  element: HTMLElement & { checkVisibility?: () => boolean },
): boolean => element.checkVisibility?.() ?? true

// The storage itself may throw when it is accessed, e.g. when the browser
// blocks the site data or when the site runs in a private mode.
const getNoticeStorage = (showOnce = false): Storage | null => {
  try {
    return showOnce ? localStorage : sessionStorage
  } catch {
    return null
  }
}

// A notice is hidden when its state cannot be read, so that a notice which
// may have been closed before is never shown again.
const isNoticeClosed = (key: string, showOnce?: boolean): boolean => {
  try {
    const storage = getNoticeStorage(showOnce)

    return storage ? storage.getItem(key) != null : true
  } catch {
    return true
  }
}

const rememberNoticeClosed = (key: string, showOnce?: boolean): void => {
  try {
    getNoticeStorage(showOnce)?.setItem(key, 'true')
  } catch {
    // The notice is still closed for the current page, it just cannot be
    // remembered for the next visit.
  }
}

/**
 * Notice component
 *
 * 通知组件
 *
 * Render the notices matching the current route, with optional confirmation and
 * fullscreen layouts, and remember the notices that should only be shown once.
 *
 * 渲染与当前路由匹配的通知，可选确认与全屏布局，并记录只应显示一次的通知。
 */
export const Notice = defineComponent({
  name: 'Notice',

  setup() {
    const router = useRouter()
    const routePath = useRoutePath()
    const noticeOptions = useNoticeOptions()
    const locale = useLocale(__NOTICE_LOCALES__)

    const isVisible = ref(false)

    const titleId = useId()
    const wrapperEl = ref<HTMLElement | null>(null)
    let lastFocused: HTMLElement | null = null

    // The options are stable between route changes, so each regexp is
    // compiled once per option instead of once per route.
    const regexpCache = new WeakMap<NoticeAttrOptions, RegExp>()

    const isNoticeMatched = (
      item: NoticeAttrOptions,
      pathname: string,
    ): boolean => {
      if (!('match' in item)) return startsWith(pathname, item.path)

      let regexp = regexpCache.get(item)

      if (!regexp) {
        regexp = new RegExp(item.match, item.matchFlags)
        regexpCache.set(item, regexp)
      }

      // `test` advances the index of a global or sticky regexp, while a
      // freshly created one always starts from the beginning.
      regexp.lastIndex = 0

      return regexp.test(pathname)
    }

    const matchedConfig = computed(() => {
      const option = noticeOptions.value.find((item) =>
        isNoticeMatched(item, routePath.value),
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

    // A fullscreen notice covers the page and blocks it, so it behaves as a
    // modal dialog: the keyboard focus is moved into it, and trapped there.
    const isDialogOpen = computed(
      () => matchedConfig.value?.fullscreen === true && isVisible.value,
    )

    const closeModal = (): void => {
      isVisible.value = false

      if (matchedConfig.value) {
        rememberNoticeClosed(
          matchedConfig.value.key,
          matchedConfig.value.showOnce,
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

    const onKeydown = (event: KeyboardEvent): void => {
      const dialog = wrapperEl.value

      if (!isDialogOpen.value || !dialog) return

      if (event.key === 'Escape') {
        // A confirmed notice can only be closed by one of its actions
        if (matchedConfig.value?.confirm) return

        event.preventDefault()
        closeModal()

        return
      }

      if (event.key !== 'Tab') return

      const focusable = [
        ...dialog.querySelectorAll<HTMLElement>(focusableSelector),
      ].filter((element) => isElementVisible(element))

      if (focusable.length === 0) {
        // Nothing can take the focus inside the dialog. A confirmed notice
        // cannot be dismissed with Escape, so the keyboard would be locked
        // here: let the focus leave instead of trapping it.
        if (!matchedConfig.value?.confirm) {
          event.preventDefault()
          dialog.focus()
        }

        return
      }

      const [first] = focusable
      const last = focusable.at(-1)!
      const active = document.activeElement

      // The focus can be outside the dialog, for example on the body after a
      // click on the backdrop: bring it back instead of letting Tab reach the
      // page behind the modal.
      if (!(active instanceof Node) || !dialog.contains(active)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()

        return
      }

      if (event.shiftKey && (active === first || active === dialog)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    watch(
      isDialogOpen,
      (open) => {
        if (open) {
          lastFocused =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null

          void nextTick(() => {
            wrapperEl.value?.focus()
          })

          return
        }

        const target = lastFocused
        lastFocused = null

        if (target?.isConnected) target.focus()
      },
      { flush: 'post' },
    )

    onMounted(() => {
      document.addEventListener('keydown', onKeydown)

      watchImmediate(matchedConfig, () => {
        isVisible.value = matchedConfig.value
          ? !isNoticeClosed(
              matchedConfig.value.key,
              matchedConfig.value.showOnce,
            )
          : false
      })
    })

    onUnmounted(() => {
      document.removeEventListener('keydown', onKeydown)
    })

    return (): VNode | VNode[] => [
      // The mask only fades, so that it always covers the whole viewport
      h(Transition, { name: 'fade-in' }, () =>
        matchedConfig.value?.fullscreen && isVisible.value
          ? h('div', {
              'class': 'vp-notice-mask',
              'aria-hidden': 'true',
              'onClick': () => {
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
                ref: wrapperEl,
                class: [
                  'vp-notice-wrapper',
                  { fullscreen: matchedConfig.value.fullscreen },
                ],
                ...(matchedConfig.value.fullscreen
                  ? {
                      'role': 'dialog',
                      'aria-modal': 'true',
                      ...(matchedConfig.value.title
                        ? { 'aria-labelledby': titleId }
                        : {}),
                      'tabindex': -1,
                    }
                  : {}),
              },
              [
                h('header', { class: 'vp-notice-title' }, [
                  matchedConfig.value.confirm
                    ? null
                    : h(
                        'button',
                        {
                          'type': 'button',
                          'class': 'vp-notice-close',
                          'aria-label': locale.value.close,
                          'onClick': closeModal,
                        },
                        [h(CloseIcon)],
                      ),
                  h('span', {
                    id: titleId,
                    innerHTML: matchedConfig.value.title,
                  }),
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
