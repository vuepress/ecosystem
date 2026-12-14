import type { KeyOptions } from '@vuepress/helper/client'
import { useKeys, useLocale } from '@vuepress/helper/client'
import type { PropType, VNode } from 'vue'
import { computed, defineComponent, h, ref, toRefs, useId } from 'vue'
import { useRouteLocale, useRouter } from 'vuepress/client'

import type { SearchSuggestion } from '../composables/index.js'
import {
  useSearchIndex,
  useSearchSuggestions,
  useSuggestionsFocus,
} from '../composables/index.js'
import type { SearchPluginLocaleConfig } from '../types.js'

/**
 * Search box component
 *
 * 搜索框组件
 *
 * Render the search input and its suggestion list, and navigate to the selected
 * suggestion.
 *
 * 渲染搜索输入框及其建议列表，并跳转到选中的建议项。
 */
export const SearchBox = defineComponent({
  name: 'SearchBox',

  props: {
    locales: {
      type: Object as PropType<SearchPluginLocaleConfig>,
      default: () => ({}),
    },

    hotKeys: Array as PropType<(KeyOptions | string)[]>,

    maxSuggestions: {
      type: Number,
      default: 5,
    },
  },

  setup(props) {
    const { locales, hotKeys, maxSuggestions } = toRefs(props)
    const locale = useLocale(locales)

    const router = useRouter()
    const routeLocale = useRouteLocale()
    const searchIndex = useSearchIndex()

    const input = ref<HTMLInputElement | null>(null)
    const isActive = ref(false)
    const query = ref('')

    const id = useId()
    const suggestionsId = `search-box-${id}-suggestions`
    const getSuggestionId = (index: number): string =>
      `${suggestionsId}-${index}`

    const suggestions = useSearchSuggestions({
      searchIndex,
      routeLocale,
      query,
      maxSuggestions,
    })
    const { focusIndex, focusNext, focusPrev } =
      useSuggestionsFocus(suggestions)

    useKeys(hotKeys, () => {
      input.value?.focus()
    })

    const showSuggestions = computed(
      () => isActive.value && suggestions.value.length > 0,
    )
    const activeDescendant = computed(() =>
      showSuggestions.value &&
      focusIndex.value >= 0 &&
      focusIndex.value < suggestions.value.length
        ? getSuggestionId(focusIndex.value)
        : undefined,
    )
    const onArrowUp = (): void => {
      if (!showSuggestions.value) return

      focusPrev()
    }
    const onArrowDown = (): void => {
      if (!showSuggestions.value) return

      focusNext()
    }
    const goTo = (index: number): void => {
      if (!showSuggestions.value) return

      const suggestion = suggestions.value[index] as
        | SearchSuggestion
        | undefined

      if (suggestion) {
        void router.push(suggestion.link).then(() => {
          query.value = ''
          focusIndex.value = 0
        })
      }
    }

    return (): VNode =>
      h(
        'form',
        {
          class: 'vp-search-bar',
          role: 'search',
        },
        [
          h('input', {
            'ref': input,
            'type': 'search',
            'role': 'combobox',
            'placeholder': locale.value.placeholder,
            'aria-label': locale.value.placeholder,
            'aria-autocomplete': 'list',
            'aria-expanded': showSuggestions.value ? 'true' : 'false',
            'aria-controls': suggestionsId,
            'aria-activedescendant': activeDescendant.value,
            'autocomplete': 'off',
            'spellcheck': false,
            'value': query.value,
            'onFocus': () => {
              isActive.value = true
            },
            'onBlur': () => {
              isActive.value = false
            },
            'onInput': (event) => {
              query.value = (event.target as HTMLInputElement).value
            },
            'onKeydown': (event) => {
              switch (event.key) {
                case 'Escape': {
                  if (!showSuggestions.value) break

                  isActive.value = false
                  input.value?.blur()
                  break
                }
                case 'ArrowUp': {
                  onArrowUp()
                  break
                }
                case 'ArrowDown': {
                  onArrowDown()
                  break
                }
                case 'Enter': {
                  event.preventDefault()
                  goTo(focusIndex.value)
                  break
                }
                default:
              }
            },
          }),
          showSuggestions.value &&
            h(
              'ul',
              {
                id: suggestionsId,
                class: 'vp-search-bar-suggestions',
                role: 'listbox',
                onMouseleave: () => {
                  focusIndex.value = -1
                },
              },
              suggestions.value.map(({ link, title, header }, index) =>
                h(
                  'li',
                  {
                    'id': getSuggestionId(index),
                    'class': [
                      'vp-search-bar-suggestion',
                      {
                        focus: focusIndex.value === index,
                      },
                    ],
                    'role': 'option',
                    'aria-selected':
                      focusIndex.value === index ? 'true' : 'false',
                    'onMouseenter': () => {
                      focusIndex.value = index
                    },
                    'onMousedown': () => {
                      goTo(index)
                    },
                  },
                  h(
                    'a',
                    {
                      href: router.resolve(link).href,
                      onClick: (event) => {
                        event.preventDefault()
                      },
                    },
                    [
                      h(
                        'span',
                        {
                          class: 'vp-search-bar-page-title',
                        },
                        title,
                      ),
                      header &&
                        h(
                          'span',
                          { class: 'vp-search-bar-page-header' },
                          `> ${header}`,
                        ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      )
  },
})
