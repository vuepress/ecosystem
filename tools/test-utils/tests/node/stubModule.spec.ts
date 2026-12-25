import { existsSync, readFileSync } from 'node:fs'

import { describe, expect, it, vi } from 'vitest'

import { getTestModuleFilePath } from '../../src/node/moduleDir.js'
import {
  getStubbedModules,
  stubModule,
  stubTempModule,
} from '../../src/node/stubModule.js'
import type { getFixtureValues } from '../__fixtures__/stubModuleConsumer.js'
import type { getCustomFixtureValues } from '../__fixtures__/stubModuleCustomConsumer.js'

const INTERNAL_ID = '@internal/test-utils-fixture'

const loadConsumer = async (): Promise<{
  getFixtureValues: typeof getFixtureValues
}> => {
  vi.resetModules()

  return import('../__fixtures__/stubModuleConsumer.js')
}

const loadCustomConsumer = async (): Promise<{
  getCustomFixtureValues: typeof getCustomFixtureValues
}> => {
  vi.resetModules()

  return import('../__fixtures__/stubModuleCustomConsumer.js')
}

describe(stubModule, () => {
  it('should stub a generated module in the node environment', async () => {
    const restoreInternal = stubModule(INTERNAL_ID, {
      fixtureValue: 'internal-value',
    })
    const restoreTemp = stubTempModule('test-utils-fixture', {
      default: 'temp-default',
      fixtureNamed: () => 'temp-named',
    })

    try {
      const { getFixtureValues } = await loadConsumer()

      expect(getFixtureValues()).toStrictEqual([
        'internal-value',
        'temp-default',
        'temp-named',
      ])
    } finally {
      restoreInternal()
      restoreTemp()
    }
  })

  it('should stub non-scoped and virtual module ids in the node environment', async () => {
    const restoreService = stubModule('my-plugin/service', {
      default: 'service-default',
    })
    const restoreVirtual = stubModule('virtual:my-data', {
      default: 'virtual-default',
      virtualValue: () => 'virtual-named',
    })

    try {
      const { getCustomFixtureValues } = await loadCustomConsumer()

      expect(getCustomFixtureValues()).toStrictEqual([
        'service-default',
        'virtual-default',
        'virtual-named',
      ])
    } finally {
      restoreService()
      restoreVirtual()
    }
  })

  it('should restore the previous stub of a module', () => {
    const registry = getStubbedModules()
    const first = stubModule(INTERNAL_ID, { fixtureValue: 'first' })
    const second = stubModule(INTERNAL_ID, { fixtureValue: 'second' })

    expect(registry[INTERNAL_ID]).toStrictEqual({ fixtureValue: 'second' })

    second()

    expect(registry[INTERNAL_ID]).toStrictEqual({ fixtureValue: 'first' })

    first()

    expect(registry[INTERNAL_ID]).toBeUndefined()
  })

  it('should remove the generated file when a new module is restored', async () => {
    const filePath = getTestModuleFilePath(INTERNAL_ID)
    const restore = stubModule(INTERNAL_ID, { fixtureValue: 'internal-value' })

    expect(existsSync(filePath)).toBe(true)

    restore()

    expect(existsSync(filePath)).toBe(false)

    // the module cannot be imported again, as its generated file is gone
    await expect(loadConsumer()).rejects.toThrow(
      /Failed to resolve|Cannot find module|has not been stubbed/u,
    )
  })

  it('should rewrite the generated file when a previous stub is restored', () => {
    const filePath = getTestModuleFilePath(INTERNAL_ID)
    const restoreFirst = stubModule(INTERNAL_ID, { fixtureValue: 'first' })
    const restoreSecond = stubModule(INTERNAL_ID, {
      extraFixtureValue: 'second',
      fixtureValue: 'second',
    })

    expect(readFileSync(filePath, 'utf8')).toContain('extraFixtureValue')

    restoreSecond()

    expect(readFileSync(filePath, 'utf8')).not.toContain('extraFixtureValue')

    restoreFirst()

    expect(existsSync(filePath)).toBe(false)
  })

  it('should fail with a clear message when the module is not stubbed', async () => {
    const restoreInternal = stubModule(INTERNAL_ID, {
      fixtureValue: 'internal-value',
    })
    const restoreTemp = stubTempModule('test-utils-fixture', {
      default: 'temp-default',
      fixtureNamed: () => 'temp-named',
    })

    // Keep the generated file but drop the stub, which simulates a module that
    // is imported without being stubbed.
    Reflect.deleteProperty(getStubbedModules(), INTERNAL_ID)

    try {
      await expect(loadConsumer()).rejects.toThrow(
        /The module "@internal\/test-utils-fixture" is imported but has not been stubbed/u,
      )
    } finally {
      restoreInternal()
      restoreTemp()
    }
  })

  it('should reject an export name that is not an identifier', () => {
    expect(() =>
      stubModule(INTERNAL_ID, { 'not-an-identifier': 'value' }),
    ).toThrow(/is not a valid identifier/u)
  })
})
