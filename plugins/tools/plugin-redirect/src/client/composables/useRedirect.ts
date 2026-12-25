import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { ComputedRef, ExtractPropTypes, PropType, Ref } from 'vue'
import { useData, useRoute, useRouter } from 'vuepress/client'

import type {
  RedirectBehaviorConfig,
  RedirectPluginLocaleData,
} from '../../shared/index.js'
import type { RedirectPluginLocaleConfig } from '../types.js'
import { statusLocalStorage, statusSessionStorage } from '../utils/index.js'
import { useRedirectLocation } from './useRedirectLocation.js'

/**
 * Props of the redirect components
 *
 * 重定向组件的 props
 */
export const propsOptions = {
  config: {
    type: Object as PropType<RedirectBehaviorConfig>,
    required: true,
  },

  locales: {
    type: Object as PropType<RedirectPluginLocaleConfig>,
    required: true,
  },
} as const

type Props = ExtractPropTypes<typeof propsOptions>

/**
 * State and actions of the redirect components
 *
 * 重定向组件的状态与操作
 */
export interface Redirect {
  /**
   * Whether the component is displayed
   *
   * 是否显示组件
   */
  showComponent: Ref<boolean>

  /**
   * Whether the visitor wants to remember the choice
   *
   * 访问者是否希望记住选择
   */
  shouldRemember: Ref<boolean>

  /**
   * Texts of the component for the target and current locales
   *
   * `null` when no redirect is available.
   *
   * 目标语言与当前语言下的组件文案
   *
   * 无可用重定向时为 `null`。
   */
  locale: ComputedRef<{
    hint: string[]
    switch: string
    cancel: string
    remember: string
  } | null>

  /**
   * Persist the visitor's choice and hide the component
   *
   * 持久化访问者的选择并隐藏组件
   */
  persistUserAction: () => void

  /**
   * Redirect to the target locale and persist the choice
   *
   * 重定向到目标语言并持久化选择
   */
  redirect: () => void
}

/**
 * Resolve the state and actions of the redirect components
 *
 * 解析重定向组件的状态与操作
 *
 * @param props - Props of the redirect components / 重定向组件的 props
 * @returns The state and actions / 状态与操作
 */
export const useRedirect = (props: Props): Redirect => {
  const { routeLocale, routePath } = useData()
  const route = useRoute()
  const redirectInfo = useRedirectLocation(props.config)
  const router = useRouter()

  const showComponent = ref(false)
  const shouldRemember = ref(false)
  const warnedLocalePaths = new Set<string>()

  const getLocaleData = (
    localePath: string,
  ): RedirectPluginLocaleData | undefined => {
    const localeData = props.locales[localePath]

    if (!localeData && !warnedLocalePaths.has(localePath)) {
      warnedLocalePaths.add(localePath)
      // oxlint-disable-next-line no-console
      console.warn(
        `[@vuepress/plugin-redirect] Locale "${localePath}" is not defined in the site locales, the redirect is skipped.`,
      )
    }

    return localeData
  }

  const redirectTarget = computed(() => {
    if (!redirectInfo.value) return null

    const { lang, localePath } = redirectInfo.value
    const targetLocale = getLocaleData(localePath)
    const currentLocale = getLocaleData(routeLocale.value)

    if (!targetLocale || !currentLocale) return null

    return { lang, localePath, targetLocale, currentLocale }
  })

  const locale = computed(() => {
    if (!redirectTarget.value) return null

    const { lang, targetLocale, currentLocale } = redirectTarget.value

    return {
      hint: [targetLocale, currentLocale].map(({ hint }) =>
        hint.replace('$1', lang),
      ),
      switch: targetLocale.switch.replace('$1', targetLocale.name),
      cancel: currentLocale.cancel,
      remember: targetLocale.remember,
    }
  })

  const persistUserAction = (): void => {
    statusSessionStorage.value[routeLocale.value] = true
    if (shouldRemember.value) statusLocalStorage.value[routeLocale.value] = true

    showComponent.value = false
  }

  const redirect = (): void => {
    if (!redirectTarget.value) return

    void router.replace(
      route.fullPath.replace(
        routeLocale.value,
        redirectTarget.value.localePath,
      ),
    )
    persistUserAction()
  }

  onMounted(() => {
    watch(routePath, () => {
      showComponent.value = false
    })

    // A language change can resolve to a locale that is not defined, in which
    // case the target disappears. Hide the component immediately instead of
    // leaving an empty shell until the auto close timer fires.
    watch(redirectTarget, (target) => {
      if (!target) showComponent.value = false
    })

    if (
      redirectTarget.value &&
      !statusSessionStorage.value[routeLocale.value] &&
      !statusLocalStorage.value[routeLocale.value]
    )
      showComponent.value = true
  })

  onBeforeUnmount(() => {
    showComponent.value = false
  })

  return {
    showComponent,
    shouldRemember,
    locale,
    persistUserAction,
    redirect,
  }
}
