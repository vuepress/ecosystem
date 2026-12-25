import type { RequiredSlot } from '@vuepress/helper/client'
import type { PropType, Ref, SlotsType, VNode } from 'vue'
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

/**
 * Tab data
 *
 * 标签页数据
 */
export interface TabProps extends Record<string, unknown> {
  id: string
}

/**
 * Options of the tabs component factory
 *
 * 标签页组件工厂的选项
 */
export interface CreateTabsComponentOptions {
  /**
   * Component name
   *
   * 组件名称
   */
  name: string

  /**
   * Prefix of the generated CSS classes
   *
   * 生成的 CSS 类名前缀
   */
  classPrefix: string

  /**
   * Store of the selected tab
   *
   * 选中标签页的存储
   */
  store: Ref<Record<string, string>>

  /**
   * Event dispatched after the active tab changes
   *
   * 激活标签页变化后派发的事件
   */
  activateEvent?: string
}

// The inferred return type keeps the props and slots of the component in the
// declaration file; a `Component` annotation would erase them for TS consumers.
const createTabsComponentImpl = ({
  name,
  classPrefix,
  store,
  activateEvent,
  // oxlint-disable-next-line typescript/explicit-function-return-type
}: CreateTabsComponentOptions) => {
  // The class layout is derived from the prefix, e.g. `vp-tab` renders
  // `vp-tabs` (root), `vp-tabs-nav`, `vp-tab-nav` (button) and `vp-tab-title`.
  const rootClass = `${classPrefix}s`
  const navClass = `${classPrefix}s-nav`
  const buttonClass = `${classPrefix}-nav`
  const titleClass = `${classPrefix}-title`

  return defineComponent({
    name,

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
       * Tab data
       *
       * 标签页数据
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

      // Switch the active tab. Code tabs additionally notify listeners after
      // the new panel is rendered, so they can measure the DOM instead of
      // guessing the classes.
      const activate = (index: number): void => {
        // Switching to the tab that is already active does not move the panels
        if (index === activeIndex.value) return

        activeIndex.value = index

        if (activateEvent) {
          void nextTick(() => {
            window.dispatchEvent(new CustomEvent(activateEvent))
          })
        }
      }

      // Update store
      const updateStore = (): void => {
        const currentTab = props.data[activeIndex.value]

        if (props.tabId && currentTab) store.value[props.tabId] = currentTab.id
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
            ({ id }) => store.value[props.tabId!] === id,
          )

          if (valueIndex !== -1) return valueIndex
        }

        return props.active
      }

      watch(
        () => props.active,
        (newActive) => {
          if (!props.tabId) activate(newActive)
        },
      )

      watch(
        () => props.data.length,
        (newLength) => {
          tabRefs.value.length = newLength

          if (newLength > 0 && activeIndex.value >= newLength)
            activate(newLength - 1)
        },
      )

      onMounted(() => {
        activate(getInitialIndex())

        watch(
          () => props.tabId && store.value[props.tabId],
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
          ? h('div', { class: rootClass }, [
              h(
                'div',
                { class: navClass, role: 'tablist' },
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
                      'class': [buttonClass, { active: isActive }],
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
                    'class': [classPrefix, { active: isActive }],
                    'id': getTabId(index),
                    'role': 'tabpanel',
                    'aria-expanded': isActive,
                  },
                  [
                    h(
                      'div',
                      { class: titleClass },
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
}

/**
 * Create a tabs component using the given CSS classes and store
 *
 * 创建使用指定类名与存储的标签页组件
 *
 * @example
 *   import { createTabsComponent } from '@vuepress/plugin-markdown-tab/client'
 *   import { ref } from 'vue'
 *
 *   const tabStore = ref<Record<string, string>>({})
 *
 *   const MyTabs = createTabsComponent({
 *     name: 'MyTabs',
 *     classPrefix: 'vp-tab',
 *     store: tabStore,
 *   })
 *
 * @param options - Component options / 组件选项
 * @returns The tabs component / 标签页组件
 */
export const createTabsComponent: typeof createTabsComponentImpl =
  createTabsComponentImpl
