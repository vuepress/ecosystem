import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import type { VNode } from 'vue'

import themeDataClientConfig from '../../../../plugins/development/plugin-theme-data/src/client/config.js'
import { useEditLink } from '../../src/client/composables/index.js'
import themeClassicClientConfig from '../../src/client/config.js'
import type { ClassicThemeLocaleData } from '../../src/shared/options.js'

type ThemeData = NonNullable<Parameters<typeof renderVuePress>[0]>['themeData']

const EditLinkProbe = defineComponent({
  setup() {
    const editLink = useEditLink()

    return (): VNode =>
      h('div', {
        'data-edit-link': editLink.value?.link ?? 'none',
        'data-edit-link-text': editLink.value?.text ?? 'none',
      })
  },
})

const renderEditLink = (
  themeData: ThemeData,
  frontmatter: Record<string, unknown> = {},
  filePathRelative: string | null = 'guide/page.md',
): Promise<string> =>
  renderVuePress({
    clientConfigs: [themeDataClientConfig, themeClassicClientConfig],
    page: {
      path: '/guide/page.html',
      title: 'Page',
      frontmatter,
      data: { filePathRelative },
    },
    rootComponent: EditLinkProbe,
    themeData,
  })

// the six fields below are the documented classic configuration, they must keep
// working without any migration
const repo = 'https://github.com/vuepress/ecosystem'

describe(useEditLink, () => {
  it('should resolve the edit link of the classic theme config', async () => {
    const html = await renderEditLink({
      repo,
      editLinkText: 'Improve this page',
    })

    expect(html).toContain(`data-edit-link="${repo}/edit/main/guide/page.md"`)
    expect(html).toContain('data-edit-link-text="Improve this page"')
  })

  it('should prefer the documentation repository options', async () => {
    const html = await renderEditLink({
      repo,
      docsRepo: 'https://github.com/vuepress/docs',
      docsBranch: 'next',
      docsDir: 'docs',
    })

    expect(html).toContain(
      'data-edit-link="https://github.com/vuepress/docs/edit/next/docs/guide/page.md"',
    )
  })

  it('should use the edit link pattern of the theme', async () => {
    const html = await renderEditLink({
      repo: 'https://gitlab.com/vuepress/docs',
      editLinkPattern: ':repo/-/blob/:branch/:path',
    })

    expect(html).toContain(
      'data-edit-link="https://gitlab.com/vuepress/docs/-/blob/main/guide/page.md"',
    )
  })

  it('should let the page override the edit link pattern', async () => {
    const html = await renderEditLink(
      { repo },
      { editLinkPattern: ':repo/blob/:branch/:path' },
    )

    expect(html).toContain(`data-edit-link="${repo}/blob/main/guide/page.md"`)
  })

  it('should fall back to the default text', async () => {
    const html = await renderEditLink({ repo })

    expect(html).toContain('data-edit-link-text="Edit this page"')
  })

  it('should render no edit link when the option is disabled', async () => {
    const html = await renderEditLink({ repo, editLink: false })

    expect(html).toContain('data-edit-link="none"')
  })

  it('should render no edit link for a page without a file path', async () => {
    const html = await renderEditLink({ repo }, {}, null)

    expect(html).toContain('data-edit-link="none"')
  })

  it('should keep the locale data compatible with the classic fields', () => {
    // a compile-time check: the documented fields are still accepted by the
    // classic theme options
    const themeData: ClassicThemeLocaleData = {
      repo,
      editLink: true,
      editLinkText: 'Improve this page',
      editLinkPattern: ':repo/edit/:branch/:path',
      docsRepo: repo,
      docsBranch: 'main',
      docsDir: 'docs',
    }

    expect(themeData.docsRepo).toBe(repo)
  })
})
