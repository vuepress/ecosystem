import { useLocale } from '@vuepress/helper/client'
import {
  onClickOutside,
  useEventListener,
  useScrollLock,
  watchImmediate,
} from '@vueuse/core'
import type { VNode } from 'vue'
import {
  computed,
  defineAsyncComponent,
  defineComponent,
  h,
  onMounted,
  onUnmounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { useLang, useRouter, useSiteLocale } from 'vuepress/client'

import {
  useActiveState,
  useArrayCycle,
  useSuggestions,
} from '../composables/index.js'
import { getSearchClientConfig } from '../define.js'
import { useSearchOptions } from '../helpers/index.js'
import { CLOSE_ICON } from '../icons/index.js'
import {
  cancelWorkerIdleTermination,
  defaultQuerySplitter,
  getSearchWorker,
  scheduleWorkerIdleTermination,
} from '../utils/index.js'
import { SearchIcon } from './icons.js'
import SearchKeyHints from './SearchKeyHints.js'
import { SearchLoading } from './SearchLoading.js'

import '../styles/search-modal.scss'

const SearchResultLoading = defineComponent({
  name: 'SearchResultLoading',

  setup() {
    const localeConfig = useLocale(getSearchClientConfig().locales)

    return (): VNode =>
      h(SearchLoading, {
        class: 'vp-search-result-wrapper',
        hint: localeConfig.value.loading,
      })
  },
})

const SearchResult = defineAsyncComponent({
  loader: () =>
    import(/* webpackChunkName: "vp-search-result" */ './SearchResult.js'),
  loadingComponent: SearchResultLoading,
})

const SUGGESTIONS_KEYCODE = new Set([
  'ArrowDown',
  'ArrowUp',
  'Escape',
  'Tab',
  'Enter',
])

const focusableSelector =
  'button:not([disabled]):not([tabindex="-1"]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const isElementVisible = (
  element: HTMLElement & { checkVisibility?: () => boolean },
): boolean => element.checkVisibility?.() ?? true

const trapFocus = (
  event: KeyboardEvent,
  dialog: HTMLElement | undefined,
): void => {
  if (!dialog) return

  const focusable = [
    ...dialog.querySelectorAll<HTMLElement>(focusableSelector),
  ].filter((element) => isElementVisible(element))

  if (focusable.length === 0) {
    event.preventDefault()
    dialog.focus()
    return
  }

  const [first] = focusable
  const last = focusable.at(-1)!
  const active = document.activeElement

  if (
    !(active instanceof Node) ||
    !dialog.contains(active) ||
    active === dialog
  ) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
    return
  }

  if (event.shiftKey && active === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

export default defineComponent({
  name: 'SearchModal',

  setup() {
    const router = useRouter()
    const lang = useLang()
    const { locales, options } = getSearchClientConfig()
    const locale = useLocale(locales)
    const siteLocale = useSiteLocale()
    const searchOptions = useSearchOptions()
    const [isActive, toggleActive] = useActiveState()

    const input = ref('')
    const queries = ref<string[]>([])
    const { enabled: enabledSuggestions, suggestions } = useSuggestions(queries)
    const showSuggestion = ref(false)

    const {
      index: activeSuggestionIndex,
      prev: activePreviousSuggestion,
      next: activeNextSuggestion,
    } = useArrayCycle(suggestions)

    const inputElement = shallowRef<HTMLInputElement>()
    const suggestionsElement = shallowRef<HTMLDivElement>()
    const modalElement = shallowRef<HTMLElement>()
    const body = shallowRef<HTMLElement>()
    // The lock must follow the body element, which is only available after
    // mounting, so the ref is passed instead of its current value
    const isLocked = useScrollLock(body)

    const hasSuggestions = computed(
      () =>
        enabledSuggestions && showSuggestion.value && suggestions.value.length,
    )

    const applySuggestion = (index = activeSuggestionIndex.value): void => {
      input.value = suggestions.value[index]
      showSuggestion.value = false
    }

    useEventListener('keydown', (event: KeyboardEvent) => {
      if (!isActive.value) return

      // handle suggestion keys
      if (hasSuggestions.value) {
        if (event.key === 'ArrowUp') activePreviousSuggestion()
        else if (event.key === 'ArrowDown') activeNextSuggestion()
        else if (event.key === 'Tab') applySuggestion()
        else if (event.key === 'Enter' || event.key === 'Escape')
          showSuggestion.value = false
        return
      }
      // hide the modal when pressing the escape key
      if (event.key === 'Escape') toggleActive(false)
      else if (event.key === 'Tab') trapFocus(event, modalElement.value)
    })

    onClickOutside(suggestionsElement, () => {
      showSuggestion.value = false
    })

    let splitRunId = 0

    const updateQueries = async (value: string): Promise<void> => {
      splitRunId += 1
      const currentRunId = splitRunId
      const result = await (
        searchOptions.value.querySplitter ?? defaultQuerySplitter
      )(value, lang.value)

      if (currentRunId === splitRunId && value === input.value)
        queries.value = result.filter((item) => item.length)
    }

    watchImmediate(input, (value) => {
      if (!value) {
        splitRunId += 1
        queries.value = []
        return
      }

      void updateQueries(value)
    })

    let removeAfterEach: (() => void) | undefined

    onMounted(() => {
      body.value = document.body
      removeAfterEach = router.afterEach(() => {
        if (isActive.value) toggleActive(false)
      })

      watch(
        isActive,
        (value) => {
          // the page behind the modal must not scroll while it is open
          isLocked.value = value

          if (value) {
            // Interacting with the modal cancels a pending termination
            cancelWorkerIdleTermination()

            // Create the shared worker as soon as the modal opens, so that the
            // first query does not wait for the search index to be loaded
            try {
              getSearchWorker()
            } finally {
              inputElement.value?.focus()
            }
          } else {
            // Reset the query so that a debounced request can not recreate the
            // worker after it has been destroyed
            input.value = ''
            queries.value = []

            // The search index is only needed while the modal is open, so the
            // worker is destroyed after the configured idle timeout
            scheduleWorkerIdleTermination(options.workerIdleTimeout)
          }
        },
        { flush: 'post', immediate: true },
      )
    })

    onUnmounted(() => {
      splitRunId += 1
      removeAfterEach?.()
      isLocked.value = false
      // No search can reuse the worker after the modal is unmounted
      scheduleWorkerIdleTermination(options.workerIdleTimeout)
    })

    const modalAttributes = {
      'ref': modalElement,
      'class': 'vp-search-modal',
      'role': 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'vp-search-label',
      'tabindex': -1,
    }

    return (): VNode | null =>
      isActive.value
        ? h('div', { class: 'vp-search-modal-wrapper' }, [
            h('div', {
              class: 'vp-search-mask',
              onClick: () => {
                toggleActive(false)
                input.value = ''
              },
            }),
            h('div', modalAttributes, [
              h('div', { class: 'vp-search-box' }, [
                h(
                  'form',
                  {
                    // Pressing Enter in the input would submit the form and
                    // reload the page, since the search is done client side
                    onSubmit: (event: Event): void => {
                      event.preventDefault()
                    },
                  },
                  [
                    h(
                      'label',
                      {
                        'id': 'vp-search-label',
                        'for': 'vp-search-input',
                        'aria-label': locale.value.search,
                      },
                      h(SearchIcon),
                    ),
                    h('input', {
                      'ref': inputElement,
                      'type': 'search',
                      'class': 'vp-search-input',
                      'id': 'vp-search-input',
                      'placeholder': locale.value.placeholder,
                      'spellcheck': 'false',
                      'autocapitalize': 'off',
                      'autocomplete': 'off',
                      'autocorrect': 'off',
                      'name': `${siteLocale.value.title}-search`,
                      'value': input.value,
                      'aria-controls': 'vp-search-results',
                      'onKeydown': (event: KeyboardEvent): void => {
                        if (
                          hasSuggestions.value &&
                          // These keys are handled by the suggestion list
                          SUGGESTIONS_KEYCODE.has(event.key)
                        )
                          event.preventDefault()
                      },
                      'onInput': ({ target }: InputEvent) => {
                        input.value = (target as HTMLInputElement).value
                        showSuggestion.value = true
                        activeSuggestionIndex.value = 0
                      },
                    }),
                    input.value
                      ? h('button', {
                          'type': 'reset',
                          'class': 'vp-search-clear-button',
                          'title': locale.value.clear,
                          'aria-label': locale.value.clear,
                          'innerHTML': CLOSE_ICON,
                          'onClick': () => {
                            input.value = ''
                          },
                        })
                      : null,
                    hasSuggestions.value
                      ? h(
                          'ul',
                          {
                            class: 'vp-search-suggestions',
                            ref: suggestionsElement,
                          },
                          suggestions.value.map((suggestion, index) =>
                            h(
                              'li',
                              {
                                class: [
                                  'vp-search-suggestion',
                                  {
                                    active:
                                      index === activeSuggestionIndex.value,
                                  },
                                ],
                                onClick: () => {
                                  applySuggestion(index)
                                },
                              },
                              [
                                h(
                                  'kbd',
                                  {
                                    class: 'vp-search-auto-complete',
                                    title: `Tab ${locale.value.autocomplete}`,
                                  },
                                  'Tab',
                                ),
                                suggestion,
                              ],
                            ),
                          ),
                        )
                      : null,
                  ],
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'vp-search-close-button',
                    onClick: () => {
                      toggleActive(false)
                      input.value = ''
                    },
                  },
                  locale.value.cancel,
                ),
              ]),

              h(SearchResult, {
                queries: queries.value,
                isFocusing: !hasSuggestions.value,
                onClose: () => {
                  toggleActive(false)
                },
                onUpdateQuery: (query: string) => {
                  input.value = query
                },
              }),

              h(SearchKeyHints),
            ]),
          ])
        : null
  },
})
