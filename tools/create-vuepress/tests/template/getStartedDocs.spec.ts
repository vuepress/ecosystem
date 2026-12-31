import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const templatePath = path.resolve(import.meta.dirname, '../../template')
const templates = ['docs', 'blog', 'blog-classic'] as const
const configurationUrl = 'https://vuepress.dev/guide/configuration.html'

describe('get-started template', () => {
  it.each(templates)(
    'should link the site configuration to the config file section in the %s template',
    (template) => {
      const guide = readFileSync(
        path.join(templatePath, template, 'get-started.md'),
        'utf-8',
      )

      expect(guide).toContain(`[config]: ${configurationUrl}#config-file`)
      expect(guide).toContain(
        `[client-config]: ${configurationUrl}#client-config-file`,
      )
    },
  )
})
