import { stubClientDefines } from '@vuepress/test-utils'
import type { Mock } from 'vitest'
import { describe, expect, it, vi } from 'vitest'
import { computed, ref } from 'vue'
import { DEVTOOLS } from 'vuepress/client'

import { setupDevTools } from '../../src/client/composables/setupDevTools.js'

interface InspectorStatePayload {
  inspectorId: string
  nodeId: string
  // the real devtools api passes `null` when no section has been added yet
  state: Record<string, unknown> | null
}

type InspectorStateHandler = (payload: InspectorStatePayload) => void

interface DevtoolsApi {
  addInspector: Mock<(...args: unknown[]) => void>
  notifyComponentUpdate: Mock<(...args: unknown[]) => void>
  sendInspectorState: Mock<(...args: unknown[]) => void>
  on: {
    getInspectorState: Mock<(handler: InspectorStateHandler) => void>
    getInspectorTree: Mock<(...args: unknown[]) => void>
    inspectComponent: Mock<(...args: unknown[]) => void>
  }
}

const { setupDevtoolsPlugin } = vi.hoisted(() => ({
  setupDevtoolsPlugin:
    vi.fn<
      (descriptor: unknown, callback: (api: DevtoolsApi) => void) => void
    >(),
}))

// The module only exposes the plugin factory, the typed `import()` form cannot
// express the hoisted mock
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@vue/devtools-api', () => ({ setupDevtoolsPlugin }))

const createDevtoolsApi = (): DevtoolsApi => ({
  addInspector: vi.fn<(...args: unknown[]) => void>(),
  notifyComponentUpdate: vi.fn<(...args: unknown[]) => void>(),
  sendInspectorState: vi.fn<(...args: unknown[]) => void>(),
  on: {
    getInspectorState: vi.fn<(handler: InspectorStateHandler) => void>(),
    getInspectorTree: vi.fn<(...args: unknown[]) => void>(),
    inspectComponent: vi.fn<(...args: unknown[]) => void>(),
  },
})

const themeData = ref({ title: 'Theme' })
const themeLocaleData = computed(() => ({ title: 'Theme Locale' }))

/**
 * Run `setupDevTools` against a mock devtools api
 *
 * @returns The handler registered for `getInspectorState`
 */
const setupInspector = (): InspectorStateHandler => {
  vi.clearAllMocks()
  const api = createDevtoolsApi()

  /* oxlint-disable promise/prefer-await-to-callbacks */
  setupDevtoolsPlugin.mockImplementation((_descriptor, callback) => {
    callback(api)
  })
  /* oxlint-enable promise/prefer-await-to-callbacks */

  const restore = stubClientDefines({ __VUEPRESS_DEV__: true })

  try {
    setupDevTools({} as never, themeData, themeLocaleData)
  } finally {
    restore()
  }

  return api.on.getInspectorState.mock.calls[0][0]
}

describe(setupDevTools, () => {
  it('should expose both theme data on the root inspector node', () => {
    const getInspectorState = setupInspector()
    const payload: InspectorStatePayload = {
      inspectorId: DEVTOOLS.INSPECTOR_ID,
      nodeId: 'THEME_DATA',
      state: null,
    }

    expect(() => {
      getInspectorState(payload)
    }).not.toThrow()
    expect(payload.state).toStrictEqual({
      'Theme Data': [
        { key: 'themeData', value: themeData.value },
        { key: 'themeLocaleData', value: themeLocaleData.value },
      ],
    })
  })

  it('should keep the state sections added by other devtools hooks', () => {
    const getInspectorState = setupInspector()
    const existingSection = [{ key: 'other', value: 'value' }]
    const payload: InspectorStatePayload = {
      inspectorId: DEVTOOLS.INSPECTOR_ID,
      nodeId: 'THEME_DATA',
      state: { Existing: existingSection },
    }

    getInspectorState(payload)

    expect(payload.state).toStrictEqual({
      'Existing': existingSection,
      'Theme Data': [
        { key: 'themeData', value: themeData.value },
        { key: 'themeLocaleData', value: themeLocaleData.value },
      ],
    })
  })

  it('should expose the matching theme data on a child inspector node', () => {
    const getInspectorState = setupInspector()
    const payload: InspectorStatePayload = {
      inspectorId: DEVTOOLS.INSPECTOR_ID,
      nodeId: 'themeData',
      state: null,
    }

    getInspectorState(payload)

    expect(payload.state).toStrictEqual({
      [DEVTOOLS.INSPECTOR_STATE_SECTION_NAME]: [
        { key: 'themeData', value: themeData.value },
      ],
    })
  })

  it('should ignore state requests from other inspectors', () => {
    const getInspectorState = setupInspector()
    const payload: InspectorStatePayload = {
      inspectorId: 'other-inspector',
      nodeId: 'THEME_DATA',
      state: {},
    }

    getInspectorState(payload)

    expect(payload.state).toStrictEqual({})
  })
})
