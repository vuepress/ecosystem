import { describe, expect, it, vi } from 'vitest'

// the generated sidebar data must not be imported by the plain client entry,
// otherwise any client import requires the theme to generate the data
vi.mock(import('@temp/theme-helper/sidebar.js'), () => {
  throw new Error('the client entry must not import the sidebar data')
})

describe('client entry', () => {
  it('should be importable without the generated sidebar data', async () => {
    const client = await import('../../src/client/index.js')

    expect(client).not.toHaveProperty('getSidebarStructure')
    expect(client).not.toHaveProperty('sidebarData')
    expect(client.resolveAutoLink).toBeTypeOf('function')
  })
})
