import type { RequiredSlot } from '@vuepress/helper/client'
import { useStorage } from '@vueuse/core'
import type { PropType, SlotsType, VNode } from 'vue'
import {
  defineComponent,
  h,
  nextTick,
  onMounted,
  ref,
  shallowRef,
  useId,
  watch,
} from 'vue'

import type { TabProps } from './VPTabs.js'

import '../styles/code-tabs.scss'

const CODE_TAB_STORE_NAME = 'VUEPRESS_CODE_TAB_STORE'

// Event dispatched after a code tab is switched, which lets other plugins react
// to the new panel, e.g. `@vuepress/shiki-twoslash` recomputes its poppers
const CODE_TAB_ACTIVATE_EVENT = 'vuepress:codeTabActivate'

const codeTabStore = useStorage<Record<string, string>>(CODE_TAB_STORE_NAME, {})

export const VPCodeTabs = defineComponent({
  name: 'VPCodeTabs',

  props: {
    /**
     * Active tab index
     *
     * 激活的标签页序号
     */
    active: {
      type: Number,
      default: 0,
    },

    /**
     * Code tab data
     *
     * 代码标签页数据
     */
    data: {
      type: Array as PropType<TabProps[]>,
      required: true,
    },

    /**
     * Tab id
     *
     * 标签页 id
     */
    tabId: String,
  },

  slots: Object as SlotsType<{
    [slot: `title${number}`]: RequiredSlot<{
      value: string
      isActive: boolean
    }>
    [slot: `tab${number}`]: RequiredSlot<{
      value: string
      isActive: boolean
    }>
  }>,

  setup(props, { slots }) {
    // `useId()` only works during setup, so the panel ids are derived from a
    // single prefix instead of being regenerated in a watcher.
    const idPrefix = useId()
    const getTabId = (index: number): string => `${idPrefix}-tab-${index}`

    // Index of current active item
    const activeIndex = ref(props.active)

    // Refs of the tab buttons
    const tabRefs = shallowRef<HTMLButtonElement[]>([])

    // Switch the active tab and notify the listeners once the new panel is
    // rendered, so they can measure the DOM instead of guessing the classes
    const activate = (index: number): void => {
      // Clicking the active tab, or syncing to the tab that is already active,
      // does not move the panels
      if (index === activeIndex.value) return

      activeIndex.value = index

      void nextTick(() => {
        window.dispatchEvent(new CustomEvent(CODE_TAB_ACTIVATE_EVENT))
      })
    }

    // Update store
    const updateStore = (): void => {
      const currentTab = props.data[activeIndex.value]

      if (props.tabId && currentTab)
        codeTabStore.value[props.tabId] = currentTab.id
    }

    // Activate next tab
    const activateNext = (index = activeIndex.value): void => {
      activate(index < props.data.length - 1 ? index + 1 : 0)
      tabRefs.value[activeIndex.value]?.focus()
    }

    // Activate previous tab
    const activatePrev = (index = activeIndex.value): void => {
      activate(index > 0 ? index - 1 : props.data.length - 1)
      tabRefs.value[activeIndex.value]?.focus()
    }

    // Handle keyboard event
    const keyboardHandler = (event: KeyboardEvent, index: number): void => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault()
        activate(index)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        activateNext()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        activatePrev()
      } else {
        return
      }

      updateStore()
    }

    const getInitialIndex = (): number => {
      if (props.tabId) {
        const valueIndex = props.data.findIndex(
          ({ id }) => codeTabStore.value[props.tabId!] === id,
        )

        if (valueIndex !== -1) return valueIndex
      }

      return props.active
    }

    onMounted(() => {
      activeIndex.value = getInitialIndex()

      watch(
        () => props.tabId && codeTabStore.value[props.tabId],
        (newValue, oldValue) => {
          if (props.tabId && newValue !== oldValue) {
            const index = props.data.findIndex(({ id }) => id === newValue)

            if (index !== -1) activate(index)
          }
        },
      )
    })

    return (): VNode | null =>
      props.data.length
        ? h('div', { class: 'vp-code-tabs' }, [
            h(
              'div',
              { class: 'vp-code-tabs-nav', role: 'tablist' },
              props.data.map(({ id }, index) => {
                const isActive = index === activeIndex.value

                return h(
                  'button',
                  {
                    'type': 'button',
                    'ref': (element) => {
                      if (element)
                        tabRefs.value[index] = element as HTMLButtonElement
                    },
                    'class': ['vp-code-tab-nav', { active: isActive }],
                    'role': 'tab',
                    'aria-controls': getTabId(index),
                    'aria-selected': isActive,
                    'onClick': () => {
                      activate(index)
                      updateStore()
                    },
                    'onKeydown': (event: KeyboardEvent) => {
                      keyboardHandler(event, index)
                    },
                  },
                  slots[`title${index}`]({ value: id, isActive }),
                )
              }),
            ),
            props.data.map(({ id }, index) => {
              const isActive = index === activeIndex.value

              return h(
                'div',
                {
                  'class': ['vp-code-tab', { active: isActive }],
                  'id': getTabId(index),
                  'role': 'tabpanel',
                  'aria-expanded': isActive,
                },
                [
                  h(
                    'div',
                    { class: 'vp-code-tab-title' },
                    slots[`title${index}`]({ value: id, isActive }),
                  ),
                  slots[`tab${index}`]({ value: id, isActive }),
                ],
              )
            }),
          ])
        : null
  },
})
