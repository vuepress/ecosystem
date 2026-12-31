import type { VueWrapper } from '@vue/test-utils'
import type { App, Component, Ref, VNode } from 'vue'
import {
  computed,
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  ref,
  shallowRef,
} from 'vue'
import type { Router } from 'vue-router'
import type {
  ClientConfig,
  ClientData,
  Layouts,
  PageChunk,
  PageData,
  PageHead,
  SiteData,
} from 'vuepress/client'
import {
  ClientOnly,
  Content,
  RouteLink,
  clientDataSymbol,
  resolvers,
  updateHeadSymbol,
  usePageLayout,
} from 'vuepress/client'
import { normalizeRoutePath, splitPath } from 'vuepress/shared'

import type {
  TestClientOptions,
  TestPageOptions,
  TestRouteOptions,
} from '../shared/types.js'
import { createTestRouter } from './createTestRouter.js'
import {
  getRoutesState,
  getSiteData,
  setClientConfigs,
  setSiteData,
  setThemeData,
} from './state.js'

/**
 * Options to mount a test client
 *
 * 挂载测试客户端的选项
 */
export interface TestMountOptions {
  /**
   * Element to attach the app to
   *
   * App 挂载的元素
   */
  attachTo?: Element
}

/**
 * A VuePress test client
 *
 * 一个 VuePress 测试客户端
 */
export interface TestClient {
  /**
   * Client configs that are applied
   *
   * 已应用的客户端配置
   */
  clientConfigs: ClientConfig[]

  /**
   * Client data that is provided to the app
   *
   * 提供给 app 的客户端数据
   */
  clientData: ClientData

  /**
   * Head configs that have been committed with `useUpdateHead()`
   *
   * 通过 `useUpdateHead()` 提交的 head 配置
   */
  headUpdates: PageHead[]

  /**
   * Mount the app to the DOM with `@vue/test-utils`
   *
   * It requires `@vue/test-utils` and a DOM environment (e.g. `happy-dom`).
   *
   * 使用 `@vue/test-utils` 将 app 挂载到 DOM
   *
   * 它需要 `@vue/test-utils` 与 DOM 环境（如 `happy-dom`）。
   *
   * @param options - Mount options / 挂载选项
   * @returns The mounted wrapper / 挂载后的 wrapper
   */
  mount: (options?: TestMountOptions) => Promise<VueWrapper>

  /**
   * Render the app to an HTML string
   *
   * It works in the `node` environment, and does not need `@vue/test-utils`.
   *
   * 将 app 渲染为 HTML 字符串
   *
   * 它可在 `node` 环境下工作，且不需要 `@vue/test-utils`。
   *
   * @returns The rendered HTML / 渲染后的 HTML
   */
  renderToString: () => Promise<string>

  /**
   * The test router
   *
   * 测试路由
   */
  router: Router

  /**
   * The injected `updateHead` util
   *
   * 注入的 `updateHead` 工具
   */
  updateHead: () => void
}

interface TestClientContext {
  clientConfigs: ClientConfig[]
  clientData: ClientData
  router: Router
  siteData: Ref<SiteData>
  updateHead: () => void
}

const globals = globalThis as Record<string, unknown>

/**
 * Toggle the runtime `__VUEPRESS_SSR__` global
 *
 * It is a runtime global instead of a compile-time define, because a unit test
 * may render both as a string (`true`) and in the DOM (`false`).
 *
 * 切换运行时的 `__VUEPRESS_SSR__` 全局变量
 *
 * 它是运行时全局变量而非编译期 define，因为单元测试可能既以字符串形式（`true`）渲染，也在 DOM 中（`false`）渲染。
 *
 * @param ssr - Whether to simulate the SSR mode / 是否模拟 SSR 模式
 */
export const setSsr = (ssr: boolean): void => {
  globals.__VUEPRESS_SSR__ = ssr
}

// The global can only hold one value, so the renders and mounts that are still
// active are tracked in order, and the previous value is restored once the last
// of them has finished.
interface SsrScope {
  released: boolean
  ssr: boolean
}

const activeSsrScopes: SsrScope[] = []
let ssrBeforeFirstScope: unknown

const releaseSsrScope = (scope: SsrScope): void => {
  if (scope.released) return

  scope.released = true
  activeSsrScopes.splice(activeSsrScopes.indexOf(scope), 1)

  const latestScope = activeSsrScopes.at(-1)

  if (latestScope) {
    setSsr(latestScope.ssr)
    return
  }

  if (ssrBeforeFirstScope === undefined) delete globals.__VUEPRESS_SSR__
  else globals.__VUEPRESS_SSR__ = ssrBeforeFirstScope
}

const enterSsrScope = (ssr: boolean): SsrScope => {
  if (activeSsrScopes.length === 0)
    ssrBeforeFirstScope = globals.__VUEPRESS_SSR__

  const scope: SsrScope = { released: false, ssr }

  activeSsrScopes.push(scope)
  setSsr(ssr)

  return scope
}

const mergePageData = (
  existingPageData: Partial<PageData> | undefined,
  page: TestPageOptions | undefined,
  routePath: string,
  defaultTitle: string = existingPageData ? routePath : '',
): PageData => {
  const { data = {}, frontmatter, lang, title } = page ?? {}
  const definedData: Partial<PageData> = Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined),
  )

  return {
    frontmatter: {},
    lang: '',
    title: defaultTitle,
    ...existingPageData,
    ...definedData,
    ...(frontmatter === undefined ? {} : { frontmatter }),
    ...(lang === undefined ? {} : { lang }),
    ...(title === undefined ? {} : { title }),
    path: routePath,
  }
}

const createContentComponent = (content: Component | string): Component =>
  typeof content === 'string'
    ? defineComponent({
        name: 'VuepressTestContent',
        setup: () => () => h('div', { innerHTML: content }),
      })
    : content

const resolveOptionRoute = (
  routePath: string,
  optionRoutes: Record<string, TestRouteOptions>,
  redirects: Record<string, string>,
): {
  existingRouteKey: string | undefined
  normalizedRoutePath: string
  redirectTarget: string | undefined
} => {
  const { pathname } = splitPath(routePath)
  const normalizedRoutePath = normalizeRoutePath(pathname)
  const encodedRoutePath = encodeURI(normalizedRoutePath)

  if (optionRoutes[normalizedRoutePath]) {
    return {
      existingRouteKey: normalizedRoutePath,
      normalizedRoutePath,
      redirectTarget: undefined,
    }
  }
  if (optionRoutes[encodedRoutePath]) {
    return {
      existingRouteKey: encodedRoutePath,
      normalizedRoutePath,
      redirectTarget: undefined,
    }
  }

  return {
    existingRouteKey: undefined,
    normalizedRoutePath,
    redirectTarget:
      redirects[normalizedRoutePath] || redirects[encodedRoutePath],
  }
}

const resolveTestRoutes = (
  optionRoutes: Record<string, TestRouteOptions>,
  routePath: string,
  options: TestClientOptions,
): Record<string, TestRouteOptions> => {
  const { existingRouteKey, normalizedRoutePath, redirectTarget } =
    resolveOptionRoute(routePath, optionRoutes, options.redirects ?? {})
  // A redirect path should only be registered as a route when the route
  // already exists or the caller explicitly defines the current page.
  const shouldInjectRoute =
    existingRouteKey !== undefined ||
    options.content !== undefined ||
    options.page !== undefined ||
    redirectTarget === undefined

  if (existingRouteKey === undefined) {
    if (!shouldInjectRoute) return optionRoutes
    return {
      ...optionRoutes,
      [normalizedRoutePath]: {
        component: createContentComponent(
          options.content ?? ((): null => null),
        ),
        pageData: mergePageData(undefined, options.page, normalizedRoutePath),
      },
    }
  }

  const existingRoute = optionRoutes[existingRouteKey]
  const mergedRoute: TestRouteOptions = {
    ...existingRoute,
    ...(options.content === undefined
      ? {}
      : { component: createContentComponent(options.content) }),
    pageData: mergePageData(
      existingRoute.pageData,
      options.page,
      existingRouteKey,
      existingRouteKey,
    ),
  }

  return { ...optionRoutes, [existingRouteKey]: mergedRoute }
}

const createAppRoot = (
  clientConfigs: ClientConfig[],
  rootComponent: Component | undefined,
  ready: Ref<boolean>,
): Component => {
  const content = defineComponent({
    name: 'VuepressTestRootContent',
    setup() {
      for (const clientConfig of clientConfigs) clientConfig.setup?.()

      if (rootComponent) return (): VNode => h(rootComponent)

      const pageLayout = usePageLayout()
      const components = clientConfigs.flatMap(({ rootComponents = [] }) =>
        rootComponents.map((component) => h(component)),
      )

      return (): VNode[] => [h(pageLayout.value), ...components]
    },
  })

  return defineComponent({
    name: 'VuepressTestRoot',
    setup: () => () => (ready.value ? h(content) : null),
  })
}

const createClientData = (
  router: Router,
  clientConfigs: ClientConfig[],
  optionLayouts: Record<string, Component>,
  initialPageData: PageData,
): {
  clientData: ClientData
  headUpdates: PageHead[]
  siteData: Ref<SiteData>
  updateHead: () => void
} => {
  const routesState = getRoutesState()
  const siteData = shallowRef(getSiteData())
  const routes = shallowRef(routesState.routes)
  const redirects = shallowRef(routesState.redirects)

  const routePath = computed(() => router.currentRoute.value.path)
  const routeLocale = computed(() =>
    resolvers.resolveRouteLocale(siteData.value.locales, routePath.value),
  )
  const siteLocaleData = computed(() =>
    resolvers.resolveSiteLocaleData(siteData.value, routeLocale.value),
  )

  const pageChunk = computed<PageChunk>(
    () =>
      (router.currentRoute.value.meta._pageChunk as PageChunk | undefined) ?? {
        _pageData: initialPageData,
        default: (): null => null,
      },
  )
  const pageData = computed(() => pageChunk.value._pageData)
  const pageFrontmatter = computed(() => pageData.value.frontmatter)
  const pageComponent = computed(() => pageChunk.value.default)

  const pageHeadTitle = computed(() =>
    resolvers.resolvePageHeadTitle(pageData.value, siteLocaleData.value),
  )
  const pageHead = computed(() =>
    resolvers.resolvePageHead(
      pageHeadTitle.value,
      pageFrontmatter.value,
      siteLocaleData.value,
    ),
  )
  const pageLang = computed(() =>
    resolvers.resolvePageLang(pageData.value, siteLocaleData.value),
  )

  const layouts = computed<Layouts>(() => {
    const overrides = {
      ...resolvers.resolveLayouts(clientConfigs),
      ...optionLayouts,
    } as Record<string, Component>

    return {
      Layout: overrides.Layout ?? Content,
      NotFound: overrides.NotFound ?? Content,
      ...overrides,
    }
  })
  const pageLayout = computed(() =>
    resolvers.resolvePageLayout(pageData.value, layouts.value),
  )

  const headUpdates: PageHead[] = []
  const updateHead = (): void => {
    headUpdates.push(pageHead.value)
  }

  return {
    clientData: {
      frontmatter: pageFrontmatter,
      head: pageHead,
      headTitle: pageHeadTitle,
      lang: pageLang,
      layouts,
      page: pageData,
      pageComponent,
      pageData,
      pageFrontmatter,
      pageHead,
      pageHeadTitle,
      pageLang,
      pageLayout,
      redirects,
      routeLocale,
      routePath,
      routes,
      site: siteData,
      siteData,
      siteLocale: siteLocaleData,
      siteLocaleData,
    },
    headUpdates,
    siteData,
    updateHead,
  }
}

const setupClientConfigs = async (
  context: TestClientContext,
  app: App,
): Promise<void> => {
  const { clientConfigs, router, siteData } = context
  const enhanceResults: Promise<void>[] = []

  for (const clientConfig of clientConfigs) {
    const result = clientConfig.enhance?.({ app, router, siteData })

    if (result) enhanceResults.push(Promise.resolve(result))
  }

  await Promise.all(enhanceResults)
}

const installApp = (context: TestClientContext, app: App): App => {
  const { clientData, updateHead } = context

  app.provide(clientDataSymbol, clientData)
  app.provide(updateHeadSymbol, updateHead)
  app.component('ClientOnly', ClientOnly)
  app.component('Content', Content)
  app.component('RouteLink', RouteLink)

  return app
}

const mountClient = async (
  context: TestClientContext,
  rootComponent: Component | undefined,
  ssr: boolean | undefined,
  mountOptions: TestMountOptions,
): Promise<VueWrapper> => {
  const ssrScope = enterSsrScope(ssr ?? false)

  try {
    const { mount } = await import('@vue/test-utils')

    // `@vue/test-utils` mounts the root component synchronously, so the page is
    // rendered only once the async `enhance` hooks have finished.
    const ready = ref(false)
    let enhanceResult: Promise<void> = Promise.resolve()

    const wrapper = mount(
      createAppRoot(context.clientConfigs, rootComponent, ready),
      {
        ...(mountOptions.attachTo ? { attachTo: mountOptions.attachTo } : {}),
        global: {
          components: { ClientOnly, Content, RouteLink },
          plugins: [
            (app: App): void => {
              enhanceResult = setupClientConfigs(context, app)
            },
            context.router,
          ],
          provide: {
            [clientDataSymbol as symbol]: context.clientData,
            [updateHeadSymbol as symbol]: context.updateHead,
          },
        },
      },
    )

    try {
      await enhanceResult
    } catch (err) {
      wrapper.unmount()
      throw err
    }

    ready.value = true

    await nextTick()

    return wrapper
  } finally {
    releaseSsrScope(ssrScope)
  }
}

const renderClient = async (
  context: TestClientContext,
  rootComponent: Component | undefined,
  ssr: boolean | undefined,
): Promise<string> => {
  const ssrScope = enterSsrScope(ssr ?? true)

  try {
    const { renderToString: render } = await import('vue/server-renderer')
    const app = installApp(
      context,
      createSSRApp(
        createAppRoot(context.clientConfigs, rootComponent, ref(true)),
      ),
    )

    app.use(context.router)

    await setupClientConfigs(context, app)

    return await render(app)
  } finally {
    releaseSsrScope(ssrScope)
  }
}

/**
 * Create a VuePress test client
 *
 * It provides the client data, the router and the generated modules that
 * `vuepress/client` needs, so that the client code of a plugin or a theme can
 * be rendered and interacted with in a unit test.
 *
 * 创建 VuePress 测试客户端
 *
 * 它提供 `vuepress/client` 所需的客户端数据、路由与生成模块，使插件或主题的客户端代码可以在单元测试中被渲染与交互。
 *
 * @example
 *   const client = await createTestClient({ content: '<p>Hello</p>' })
 *
 *   expect(await client.renderToString()).toContain('<p>Hello</p>')
 *
 * @param options - Options to create the test client / 创建测试客户端的选项
 * @returns The test client / 测试客户端
 */
export const createTestClient = async (
  options: TestClientOptions = {},
): Promise<TestClient> => {
  const {
    base = '/',
    clientConfigs = [],
    layouts: optionLayouts = {},
    page = {},
    redirects = {},
    rootComponent,
    route,
    routes: optionRoutes = {},
    site = {},
    ssr,
    themeData = {},
  } = options

  const routePath = route ?? page.path ?? '/'
  const { existingRouteKey, normalizedRoutePath } = resolveOptionRoute(
    routePath,
    optionRoutes,
    redirects,
  )
  const existingRoute =
    existingRouteKey === undefined ? undefined : optionRoutes[existingRouteKey]
  const initialRoutePath = existingRouteKey ?? normalizedRoutePath
  const initialPageData = mergePageData(
    existingRoute?.pageData,
    page,
    initialRoutePath,
    existingRoute ? initialRoutePath : undefined,
  )

  setSiteData({ base, ...site })
  setThemeData(themeData)
  setClientConfigs(clientConfigs)

  const router = await createTestRouter({
    base,
    initialPath: routePath,
    redirects,
    routes: resolveTestRoutes(optionRoutes, routePath, options),
  })

  const { clientData, headUpdates, siteData, updateHead } = createClientData(
    router,
    clientConfigs,
    optionLayouts,
    initialPageData,
  )

  const context: TestClientContext = {
    clientConfigs,
    clientData,
    router,
    siteData,
    updateHead,
  }

  return {
    clientConfigs,
    clientData,
    headUpdates,

    mount: (mountOptions: TestMountOptions = {}): Promise<VueWrapper> =>
      mountClient(context, rootComponent, ssr, mountOptions),

    renderToString: (): Promise<string> =>
      renderClient(context, rootComponent, ssr),

    router,
    updateHead,
  }
}
