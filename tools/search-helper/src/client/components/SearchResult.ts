// oxlint-disable max-lines-per-function
import { isPlainObject, useLocale } from '@vuepress/helper/client'
import { useEventListener } from '@vueuse/core'
import type { PropType, VNode } from 'vue'
import { computed, defineComponent, h, toRef, useId, watch } from 'vue'
import { RouteLink, useRouteLocale, useRouter } from 'vuepress/client'

import type { MatchedContent, MatchedItem } from '../../shared/index.js'
import {
  useQueryHistory,
  useResultHistory,
  useResults,
} from '../composables/index.js'
import { useHistoryNavigation } from '../composables/useHistoryNavigation.js'
import { useResultNavigation } from '../composables/useResultNavigation.js'
import { getSearchClientConfig } from '../define.js'
import { CLOSE_ICON } from '../icons/index.js'
import { getResultPath } from '../utils/index.js'
import { HeadingIcon, HeartIcon, HistoryIcon, TitleIcon } from './icons.js'
import { SearchLoading } from './SearchLoading.js'

import '../styles/search-result.scss'

const renderMatchedContent = ({
  text,
  highlights,
}: MatchedContent): (VNode | string)[] => {
  const nodes: (VNode | string)[] = []
  let cursor = 0

  for (let i = 0; i < highlights.length; i += 2) {
    const start = highlights[i]
    const end = highlights[i + 1]

    if (start > cursor) nodes.push(text.slice(cursor, start))
    nodes.push(h('mark', text.slice(start, end)))
    cursor = end
  }

  if (cursor < text.length) nodes.push(text.slice(cursor))

  return nodes
}

export default defineComponent({
  name: 'SearchResult',

  props: {
    /**
     * Query string
     *
     * 查询字符串
     */
    queries: {
      type: Array as PropType<string[]>,
      required: true,
    },

    /**
     * Whether is focusing
     *
     * 是否被聚焦
     */
    isFocusing: Boolean,
  },

  emits: ['close', 'updateQuery'],

  setup(props, { emit }) {
    const router = useRouter()
    const routeLocale = useRouteLocale()
    const recordIdPrefix = useId()
    const locale = useLocale(getSearchClientConfig().locales)
    const {
      enabled: enableQueryHistory,
      addQueryHistory,
      queryHistories,
      removeQueryHistory,
    } = useQueryHistory()
    const {
      enabled: enableResultHistory,
      resultHistories,
      addResultHistory,
      removeResultHistory,
    } = useResultHistory()
    const enableHistory = enableQueryHistory || enableResultHistory

    const queries = toRef(props, 'queries')
    const { results, isSearching } = useResults(queries)

    const {
      activatedResultIndex,
      activatedResultContentIndex,
      activatedContent,
      activeNextResultContent,
      activePreviousResultContent,
      resetResultNavigation,
    } = useResultNavigation(results)

    const {
      activatedHistoryStatus,
      hasHistory,
      activePreviousHistory,
      activeNextHistory,
      syncActivatedHistory,
    } = useHistoryNavigation({
      enableQueryHistory,
      enableResultHistory,
      queryHistories,
      resultHistories,
    })

    const hasResults = computed(() => results.value.length > 0)

    const getDisplay = (matchedItem: MatchedItem): (VNode | string)[] => {
      if (matchedItem.type === 'customField') {
        const formatterConfig =
          getSearchClientConfig().customFieldConfig?.[matchedItem.index]

        const [prefix, suffix = ''] = (
          (isPlainObject(formatterConfig)
            ? formatterConfig[routeLocale.value]
            : formatterConfig) ?? ''
        ).split('$content')

        return matchedItem.display.map((content) =>
          h('div', [prefix, ...renderMatchedContent(content), suffix]),
        )
      }

      return matchedItem.display.map((content) =>
        h('div', renderMatchedContent(content)),
      )
    }

    const resetSearchResult = (): void => {
      resetResultNavigation()
      emit('updateQuery', '')
      emit('close')
    }

    const renderSearchQueryHistory = (): VNode | null =>
      enableQueryHistory
        ? h(
            'div',
            { class: 'vp-search-records' },
            h('div', { class: 'vp-search-record' }, [
              h(
                'div',
                { class: 'vp-search-record-title' },
                locale.value.queryHistory,
              ),
              h(
                'ul',
                { class: 'vp-search-record-contents', role: 'listbox' },
                queryHistories.value.map((item, historyIndex) => {
                  const active =
                    activatedHistoryStatus.isQuery &&
                    activatedHistoryStatus.index === historyIndex

                  return h(
                    'li',
                    {
                      'class': ['vp-search-record-matches', { active }],
                      'role': 'option',
                      'aria-selected': active,
                      'onClick': () => {
                        emit('updateQuery', item)
                      },
                    },
                    h('div', [
                      h(HistoryIcon, {
                        class: 'vp-search-record-type',
                      }),
                      h('div', { class: 'vp-search-record-content' }, item),
                      h('button', {
                        'type': 'button',
                        'class': 'vp-search-remove-icon',
                        'title': locale.value.remove,
                        'aria-label': locale.value.remove,
                        'innerHTML': CLOSE_ICON,
                        'onClick': (event: Event) => {
                          event.preventDefault()
                          event.stopPropagation()
                          removeQueryHistory(historyIndex)
                        },
                      }),
                    ]),
                  )
                }),
              ),
            ]),
          )
        : null

    const renderSearchResultHistory = (): VNode | null =>
      enableResultHistory
        ? h(
            'ul',
            { class: 'vp-search-records' },
            h('li', { class: 'vp-search-record' }, [
              h(
                'div',
                { class: 'vp-search-record-title' },
                locale.value.resultHistory,
              ),
              h(
                'ul',
                { class: 'vp-search-record-contents', role: 'listbox' },
                resultHistories.value.map((item, historyIndex) => {
                  const active =
                    !activatedHistoryStatus.isQuery &&
                    activatedHistoryStatus.index === historyIndex

                  return h(
                    'li',
                    {
                      'class': ['vp-search-record-matches', { active }],
                      'role': 'option',
                      'aria-selected': active,
                    },
                    [
                      h(
                        RouteLink,
                        {
                          to: item.link,
                          onClick: () => {
                            resetSearchResult()
                          },
                        },
                        () => [
                          h(HistoryIcon, {
                            class: 'vp-search-record-type',
                          }),
                          h('div', { class: 'vp-search-record-content' }, [
                            item.header
                              ? h(
                                  'div',
                                  { class: 'vp-search-record-content-header' },
                                  item.header,
                                )
                              : null,
                            h(
                              'div',
                              item.display.flatMap((content) =>
                                renderMatchedContent(content),
                              ),
                            ),
                          ]),
                        ],
                      ),
                      h('button', {
                        'type': 'button',
                        'class': 'vp-search-remove-icon',
                        'title': locale.value.remove,
                        'aria-label': locale.value.remove,
                        'innerHTML': CLOSE_ICON,
                        'onClick': (event: Event) => {
                          event.preventDefault()
                          event.stopPropagation()
                          removeResultHistory(historyIndex)
                        },
                      }),
                    ],
                  )
                }),
              ),
            ]),
          )
        : null

    useEventListener('keydown', (event: KeyboardEvent) => {
      if (!props.isFocusing) return

      // The history replaces the results only when the query is empty, so the
      // panel that is rendered is the only one the keyboard may navigate
      if (props.queries.length === 0) {
        if (!hasHistory.value) return

        if (event.key === 'ArrowUp') {
          event.preventDefault()
          activePreviousHistory()
        } else if (event.key === 'ArrowDown') {
          event.preventDefault()
          activeNextHistory()
        } else if (event.key === 'Enter') {
          // the lists may have changed before the watcher is flushed
          syncActivatedHistory()

          const { isQuery, index } = activatedHistoryStatus

          if (isQuery) {
            const query = queryHistories.value[index]

            if (query !== undefined) {
              event.preventDefault()
              emit('updateQuery', query)
            }
          } else {
            const item = resultHistories.value[index]

            if (item) {
              void router.push(item.link)
              resetSearchResult()
            }
          }
        }
      } else if (!isSearching.value && hasResults.value) {
        if (event.key === 'ArrowUp') {
          event.preventDefault()
          activePreviousResultContent()
        } else if (event.key === 'ArrowDown') {
          event.preventDefault()
          activeNextResultContent()
        } else if (event.key === 'Enter') {
          const item = activatedContent.value

          if (item) {
            addQueryHistory(props.queries.join(' '))
            addResultHistory(item)
            void router.push(getResultPath(item))
            resetSearchResult()
          }
        }
      }
    })

    watch(
      [activatedResultIndex, activatedResultContentIndex],
      () => {
        document
          .querySelector(
            '.vp-search-record.active .vp-search-record-matches.active',
          )
          ?.scrollIntoView(false)
      },
      { flush: 'post' },
    )

    watch(
      () => [activatedHistoryStatus.isQuery, activatedHistoryStatus.index],
      () => {
        document
          .querySelector(
            '.vp-search-record-contents .vp-search-record-matches.active',
          )
          ?.scrollIntoView(false)
      },
      { flush: 'post' },
    )

    return (): VNode =>
      h(
        'div',
        {
          id: 'vp-search-results',
          class: [
            'vp-search-result-wrapper',
            {
              'vp-search-loading':
                props.queries.length > 0 && isSearching.value,
              'empty':
                props.queries.length > 0
                  ? !hasResults.value
                  : !hasHistory.value,
            },
          ],
        },
        props.queries.length > 0
          ? isSearching.value
            ? h(SearchLoading, { hint: locale.value.searching })
            : hasResults.value
              ? h(
                  'div',
                  {
                    'class': 'vp-search-records',
                    'role': 'listbox',
                    'aria-labelledby': 'vp-search-label',
                  },
                  results.value.map(({ title, contents }, index) => {
                    const isCurrentResultActive =
                      activatedResultIndex.value === index
                    const titleId = `${recordIdPrefix}-${index}`

                    return h(
                      'div',
                      {
                        'class': [
                          'vp-search-record',
                          { active: isCurrentResultActive },
                        ],
                        'role': 'group',
                        'aria-labelledby': titleId,
                      },
                      [
                        h(
                          'div',
                          { id: titleId, class: 'vp-search-record-title' },
                          title || locale.value.defaultTitle,
                        ),
                        h(
                          'ul',
                          { class: 'vp-search-record-contents' },
                          contents.map((item, contentIndex) => {
                            const isCurrentContentActive =
                              isCurrentResultActive &&
                              activatedResultContentIndex.value === contentIndex

                            return h(
                              'li',
                              {
                                'class': [
                                  'vp-search-record-matches',
                                  { active: isCurrentContentActive },
                                ],
                                'role': 'option',
                                'aria-selected': isCurrentContentActive,
                              },
                              h(
                                RouteLink,
                                {
                                  to: getResultPath(item),
                                  onClick: () => {
                                    addQueryHistory(props.queries.join(' '))
                                    addResultHistory(item)
                                    resetSearchResult()
                                  },
                                },
                                () => [
                                  item.type === 'text'
                                    ? null
                                    : h(
                                        item.type === 'title'
                                          ? TitleIcon
                                          : item.type === 'heading'
                                            ? HeadingIcon
                                            : HeartIcon,
                                        { class: 'vp-search-record-type' },
                                      ),
                                  h(
                                    'div',
                                    { class: 'vp-search-record-content' },
                                    [
                                      item.type === 'text' && item.header
                                        ? h(
                                            'div',
                                            {
                                              class:
                                                'vp-search-record-content-header',
                                            },
                                            item.header,
                                          )
                                        : null,
                                      h('div', getDisplay(item)),
                                    ],
                                  ),
                                ],
                              ),
                            )
                          }),
                        ),
                      ],
                    )
                  }),
                )
              : locale.value.emptyResult
          : enableHistory
            ? hasHistory.value
              ? [renderSearchQueryHistory(), renderSearchResultHistory()]
              : locale.value.emptyHistory
            : locale.value.emptyResult,
      )
  },
})
