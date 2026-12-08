// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the redirect map stub must be registered before the composable import, and the mocks are restored after each test
import { flushPromises } from '@vue/test-utils'
import { stubModule } from '@vuepress/test-utils'
import { createTestClient } from '@vuepress/test-utils/client'
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import type { RedirectBehaviorConfig } from '../../src/shared/index.js'

const redirectMap: Record<string, string> = {}

// The composable reads the generated redirect map at module scope, so it must
// be stubbed before it is imported dynamically.
const restoreRedirectMap = stubModule('@temp/redirect/map.js', { redirectMap })

const config: RedirectBehaviorConfig = {
  autoLocale: true,
  config: { '/': ['en-US'], '/zh/': ['zh-CN'] },
  defaultBehavior: 'defaultLocale',
  defaultLocale: '/',
  localeFallback: true,
}

const site = {
  locales: {
    '/': { lang: 'en-US', title: 'My Site' },
    '/zh/': { lang: 'zh-CN', title: '我的站点' },
  },
  title: 'My Site',
}

type SetupDevServerRedirect = (options: RedirectBehaviorConfig) => void
type TestRouter = Awaited<ReturnType<typeof createTestClient>>['router']

const loadSetupDevServerRedirect = async (): Promise<SetupDevServerRedirect> =>
  (await import('../../src/client/composables/setupDevServerRedirect.js'))
    .setupDevServerRedirect

const resetRedirectMap = (): void => {
  for (const from of Object.keys(redirectMap))
    Reflect.deleteProperty(redirectMap, from)
}

const setLanguages = (languages: string[]): void => {
  Object.defineProperty(navigator, 'languages', {
    configurable: true,
    value: languages,
  })
}

const addPageRoutes = (router: TestRouter, paths: string[]): void => {
  for (const path of paths)
    router.addRoute({ path, component: { render: () => null } })
}

const mountRedirectClient = async (
  setup: SetupDevServerRedirect,
  route: string,
  routePaths: string[],
): Promise<Awaited<ReturnType<typeof createTestClient>>> => {
  const pageData = { path: route, title: route }
  const client = await createTestClient({
    clientConfigs: [{ setup: (): void => setup(config) }],
    page: pageData,
    route,
    routes: Object.fromEntries(
      routePaths.map((path) => [path, { pageData: { path, title: path } }]),
    ),
    site,
  })

  addPageRoutes(client.router, routePaths)

  await client.mount()
  await flushPromises()

  return client
}

describe('dev server redirect', () => {
  beforeEach(() => {
    resetRedirectMap()
    setLanguages(['zh-CN'])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(() => {
    restoreRedirectMap()
  })

  it('redirects a non-root page to the matched locale page', async () => {
    const setup = await loadSetupDevServerRedirect()
    const client = await mountRedirectClient(setup, '/foo.html', [
      '/',
      '/zh/',
      '/zh/foo.html',
    ])

    expect(client.router.currentRoute.value.path).toBe('/zh/foo.html')
  })

  it('redirects the root path to the matched locale homepage', async () => {
    const setup = await loadSetupDevServerRedirect()
    const client = await mountRedirectClient(setup, '/', ['/', '/zh/'])

    expect(client.router.currentRoute.value.path).toBe('/zh/')
  })

  it('navigates to an external redirect target in the same tab', async () => {
    redirectMap['/external.html'] = 'https://example.com/foo'

    const replace = vi
      .spyOn(window.location, 'replace')
      .mockImplementation(() => {})
    const open = vi.spyOn(window, 'open').mockReturnValue(null)

    const setup = await loadSetupDevServerRedirect()
    await mountRedirectClient(setup, '/external.html', [])

    expect(replace).toHaveBeenCalledWith('https://example.com/foo')
    expect(open).not.toHaveBeenCalled()
  })
})
