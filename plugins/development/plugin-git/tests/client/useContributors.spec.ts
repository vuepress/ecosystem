import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'

import { withGitClient } from './withGitClient.js'

const createProbe = (useContributors: () => { value: unknown[] }): Component =>
  defineComponent({
    name: 'ContributorsProbe',
    setup: () => {
      const contributors = useContributors()

      return () =>
        h(
          'div',
          { class: 'probe' },
          contributors.value.length === 0 ? 'empty' : 'contributors',
        )
    },
  })

describe('contributors composable', () => {
  it('should return an empty list when the page has no git data', async () => {
    await withGitClient(
      { contributors: true },
      async ({ composables, renderVuePress }) => {
        const html = await renderVuePress({
          page: { data: {}, path: '/', title: 'Home' },
          rootComponent: createProbe(composables.useContributors),
          site: { lang: 'en-US', title: 'Site' },
        })

        expect(html).toContain('empty')
      },
    )
  })
})
