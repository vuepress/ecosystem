// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { stubModule, stubTempModule } from '../../src/node/stubModule.js'
import type { getDomFixtureValues } from '../__fixtures__/stubModuleDomConsumer.js'

const INTERNAL_ID = '@internal/test-utils-dom-fixture'

const loadConsumer = async (): Promise<{
  getDomFixtureValues: typeof getDomFixtureValues
}> => {
  vi.resetModules()

  return import('../__fixtures__/stubModuleDomConsumer.js')
}

describe('stubModule in a DOM environment', () => {
  it('should stub a generated module in the happy-dom environment', async () => {
    const restoreInternal = stubModule(INTERNAL_ID, {
      fixtureValue: 'dom-internal',
    })
    const restoreTemp = stubTempModule('test-utils-dom', {
      default: 'dom-default',
      fixtureNamed: () => 'dom-named',
    })

    try {
      const { getDomFixtureValues } = await loadConsumer()

      expect(getDomFixtureValues()).toStrictEqual([
        'dom-internal',
        'dom-default',
        'dom-named',
      ])
    } finally {
      restoreInternal()
      restoreTemp()
    }
  })
})
