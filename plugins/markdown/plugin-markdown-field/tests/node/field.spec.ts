import markdownIt from 'markdown-it'
import type { MarkdownIt } from 'markdown-it'
import { describe, expect, it } from 'vitest'

import { field } from '../../src/node/field.js'

const createMarkdownIt = (): MarkdownIt => markdownIt().use(field)

describe(field, () => {
  it('should wrap fields with vp-field container', () => {
    const md = createMarkdownIt()

    expect(
      md.render(`::: fields
@\`theme\` type="ThemeConfig" required
Theme Config
:::
`),
    ).toBe(`<div class="vp-fields">
<div class="vp-field">
<div class="vp-field-header">
<span class="vp-field-name" id="theme">theme</span>
<span class="vp-field-badges">
  <span class="vp-field-required">Required</span>
</span>
<code class="vp-field-type">ThemeConfig</code>
</div>
<div class="vp-field-description">
<p>Theme Config</p>
</div>
</div>
</div>
`)
  })

  it('should render optional and default attributes', () => {
    const md = createMarkdownIt()

    expect(
      md.render(`::: fields
@\`enabled\` type="boolean" optional default=\`true\`
Whether it's enabled
:::
`),
    ).toBe(`<div class="vp-fields">
<div class="vp-field">
<div class="vp-field-header">
<span class="vp-field-name" id="enabled">enabled</span>
<span class="vp-field-badges">
  <span class="vp-field-optional">Optional</span>
</span>
<code class="vp-field-type">boolean</code>
</div>
<div class="vp-field-default">
<span class="vp-field-default-label">Default</span>
<code>true</code>
</div>
<div class="vp-field-description">
<p>Whether it's enabled</p>
</div>
</div>
</div>
`)
  })

  it('should render a backtick default value as inline code', () => {
    const result = createMarkdownIt().render(`::: fields
@\`theme\` default=\`'nord'\`
:::
`)

    expect(result).toContain(
      '<span class="vp-field-default-label">Default</span>\n<code>&#39;nord&#39;</code>',
    )
  })

  it('should render a plain default value as text', () => {
    const result = createMarkdownIt().render(`::: fields
@\`timeout\` type=number default="Determined by the theme"
:::
`)

    expect(result).toContain(
      '<span class="vp-field-default-label">Default</span>\nDetermined by the theme',
    )
    expect(result).not.toContain('<code>Determined by the theme</code>')
  })

  it('should render a plain default value as inline markdown without double escaping', () => {
    const result = createMarkdownIt().render(`::: fields
@\`timeout\` type=number default="**a & b** <c> and \`x < y\`"
:::
`)

    expect(result).toContain(
      '<span class="vp-field-default-label">Default</span>\n<strong>a &amp; b</strong> &lt;c&gt; and <code>x &lt; y</code>',
    )
    expect(result).not.toContain('&amp;amp;')
    expect(result).not.toContain('&amp;lt;')
  })

  it('should render a plain default value with inline code and the markdown env', () => {
    const md = createMarkdownIt()
    let linkEnv: unknown

    md.renderer.rules.link_open = (
      _tokens,
      _index,
      _options,
      env,
      _self,
    ): string => {
      linkEnv = env

      return '<a>'
    }

    const result = md.render(
      `::: fields
@\`link\` type=string default="See \`a < b\` and [target](./target.md)"
:::
`,
      { filePathRelative: 'guide/a.md' },
    )

    expect(result).toContain('<code>a &lt; b</code>')
    expect(result).toContain('<a>target</a>')
    expect(linkEnv).toMatchObject({ filePathRelative: 'guide/a.md' })
  })

  it('should render a boolean attribute without a value as a name badge', () => {
    const result = createMarkdownIt().render(`::: fields
@\`theme\` gfm
:::
`)

    expect(result).toContain('<span class="vp-field-attr">gfm</span>')
    expect(result).not.toContain('gfm:')
  })

  it('should escape custom attribute values in badges', () => {
    const result = createMarkdownIt().render(`::: fields
@\`theme\` label="a&b"
:::
`)

    expect(result).toContain(
      '<span class="vp-field-attr">label: a&amp;b</span>',
    )
    expect(result).not.toContain('&amp;amp;')
  })

  it('should mark deprecated fields', () => {
    const md = createMarkdownIt()

    const result = md.render(`::: fields
@\`other\` type="string" deprecated
Deprecated field
:::
`)

    expect(result).toContain('class="vp-field deprecated"')
    expect(result).toContain('class="vp-field-deprecated"')
    expect(result).toContain('>Deprecated<')
  })

  it('should support nested fields', () => {
    const md = createMarkdownIt()

    const result = md.render(`::: fields
@\`parent\` type="object"
Parent description.
@@\`parent.name\` type="string"
Name description.
:::
`)

    expect(result).toContain('<dl>')
    expect(result).toContain('Parent description.')
    expect(result).toContain('Name description.')
  })

  it('should escape field name and values', () => {
    const md = createMarkdownIt()
    const result = md.render(`::: fields
@\`a<b\` type="st&r"
:::
`)

    expect(result).toContain('>a&lt;b</span>')
    expect(result).toContain('st&amp;r')
  })

  it('should use locale config for badges', () => {
    const md = markdownIt().use(field, {
      locales: {
        '/': {
          default: 'Default',
          required: 'Required',
          optional: 'Optional',
          deprecated: 'Deprecated',
        },
        '/zh/': {
          default: '默认值',
          required: '必填',
          optional: '可选',
          deprecated: '已弃用',
        },
      },
    })

    const zhResult = md.render(
      `::: fields
@\`theme\` type="ThemeConfig" required default="{}"
Theme Config

@\`enabled\` type="boolean" optional
Enabled
:::
`,
      { filePathRelative: 'zh/foo.md' },
    )

    expect(zhResult).toContain('>必填<')
    expect(zhResult).toContain('>可选<')
    expect(zhResult).toContain('>默认值<')

    const enResult = md.render(
      `::: fields
@\`theme\` type="ThemeConfig" required
Theme Config
:::
`,
      { filePathRelative: 'foo.md' },
    )

    expect(enResult).toContain('>Required<')
  })

  it('should add slugified ids to field items', () => {
    const md = createMarkdownIt()

    const result = md.render(`::: fields
@\`markdown.chartjs\` type="boolean"
Chart.js support

@\`markdown.DANGEROUS_ALLOW_SCRIPT_EXECUTION\` type="boolean"
Allow script execution
:::
`)

    expect(result).toContain(
      '<span class="vp-field-name" id="markdown-chartjs">',
    )
    expect(result).toContain(
      '<span class="vp-field-name" id="markdown-dangerous-allow-script-execution">',
    )
  })

  it('should publish field ids to the markdown env', () => {
    const md = createMarkdownIt()
    const env: Record<string, unknown> = {}

    md.render(
      `::: fields
@\`theme\` type="ThemeConfig"
Theme Config
:::
`,
      env,
    )

    expect(env.markdownAnchors).toStrictEqual(['theme'])
  })

  it('should strip array and record placeholders from field ids', () => {
    const md = createMarkdownIt()

    const result = md.render(`::: fields
@\`contributors.info[*].username\` type=string
Username

@\`config[*].actions[*].text\` type=string
Text

@\`locales.<localePath>.title\` type=string
Title
:::
`)

    expect(result).toContain(
      '<span class="vp-field-name" id="contributors-info-username">contributors.info[*].username</span>',
    )
    expect(result).toContain(
      '<span class="vp-field-name" id="config-actions-text">config[*].actions[*].text</span>',
    )
    expect(result).toContain(
      '<span class="vp-field-name" id="locales-localepath-title">locales.&lt;localePath&gt;.title</span>',
    )
  })

  it('should make duplicate field ids unique', () => {
    const md = createMarkdownIt()

    const result = md.render(`::: fields
@\`theme\` type="object"
Theme config

@@\`theme\` type="string"
Nested theme
:::
`)

    expect(result).toContain('id="theme"')
    expect(result).toContain('id="theme-1"')
  })

  it('should not conflict with ids already used in the page', () => {
    const md = createMarkdownIt()

    // `#theme` is used by the fields container, so the field item should not reuse it
    const result = md.render(`::: fields #theme
@\`theme\` type="object"
Theme config
:::
`)

    expect(result).toContain('<span class="vp-field-name" id="theme-1">')
  })

  it('should use custom slugify', () => {
    const md = markdownIt().use(field, {
      slugify: (str) => `field-${str}`,
    })

    const result = md.render(`::: fields
@\`theme\` type="object"
Theme config
:::
`)

    expect(result).toContain('<span class="vp-field-name" id="field-theme">')
  })

  it('should escape custom locale strings', () => {
    const md = markdownIt().use(field, {
      locales: {
        '/': {
          default: 'A & <b>B</b>',
          required: '<i>R</i>',
          optional: 'O & O',
          deprecated: '<s>D</s>',
        },
      },
    })

    const result = md.render(`::: fields
@\`theme\` type="string" required optional deprecated default="x"
Theme Config
:::
`)

    expect(result).toContain(
      '<span class="vp-field-default-label">A &amp; &lt;b&gt;B&lt;/b&gt;</span>',
    )
    expect(result).toContain(
      '<span class="vp-field-required">&lt;i&gt;R&lt;/i&gt;</span>',
    )
    expect(result).toContain('<span class="vp-field-optional">O &amp; O</span>')
    expect(result).toContain(
      '<span class="vp-field-deprecated">&lt;s&gt;D&lt;/s&gt;</span>',
    )
    expect(result).not.toContain('<b>B</b>')
  })

  it('should handle a __proto__ id without collisions', () => {
    const md = markdownIt().use(field, {
      slugify: () => '__proto__',
    })

    const result = md.render(`::: fields
@\`first\` type="string"
First

@\`second\` type="string"
Second
:::
`)

    expect(result).toContain('<span class="vp-field-name" id="__proto__">')
    expect(result).toContain('<span class="vp-field-name" id="__proto__-1">')
  })

  it('should skip the id rule in inline mode', () => {
    const md = createMarkdownIt()
    const rules = (
      md.core.ruler as unknown as {
        __rules__: { name: string; fn: (state: unknown) => void }[]
      }
    ).__rules__
    const rule = rules.find(({ name }) => name === 'markdown-field-id')

    expect(rule).toBeDefined()

    const attrs: [string, string][] = []
    const token = {
      type: 'fields_field_open',
      meta: { name: 'theme' },
      attrGet: (): null => null,
      attrSet: (name: string, value: string): void => {
        attrs.push([name, value])
      },
    }
    const env: Record<string, unknown> = {}

    rule?.fn({ inlineMode: true, tokens: [token], env })

    expect(attrs).toStrictEqual([])
    expect(env).not.toHaveProperty('markdownAnchors')
  })

  it('should keep a field that is not closed as plain content', () => {
    const md = createMarkdownIt()

    const result = md.render(`::: fields
@theme type="object"
:::
`)

    expect(result).not.toContain('<span class="vp-field-name"')
  })

  it('should keep an escaped marker as content', () => {
    const md = createMarkdownIt()

    const result = md.render(`::: fields
@\`theme\` type=object

\\@\`not-a-field\`
:::
`)

    expect(result).toContain('<p>@<code>not-a-field</code></p>')
    expect(result).not.toContain('id="not-a-field"')
  })
})
