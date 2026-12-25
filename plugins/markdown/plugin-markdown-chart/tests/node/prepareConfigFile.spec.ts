import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'

import { prepareConfigFile } from '../../src/node/prepareConfigFile.js'
import type { MermaidDiagramId } from '../../src/shared/mermaid.js'

/**
 * Check that a generated file is valid JavaScript
 *
 * @param content - Generated code / 生成的代码
 * @returns Nothing / 无返回值
 */
const expectValidJS = (content: string): void => {
  const dir = mkdtempSync(path.join(tmpdir(), 'vuepress-mermaid-config-'))
  const file = path.join(dir, 'config.mjs')

  try {
    writeFileSync(file, content)

    expect(() =>
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' }),
    ).not.toThrow()
  } finally {
    rmSync(dir, { force: true, recursive: true })
  }
}

/**
 * Create an app stub that records the generated temp files
 *
 * 创建一个会记录生成的临时文件的 app 桩
 *
 * @returns The app stub and the temp files / app 桩与临时文件
 */
const createApp = (): {
  app: App
  files: Map<string, string>
} => {
  const files = new Map<string, string>()

  return {
    files,
    app: {
      writeTemp: (filePath: string, content: string): Promise<string> => {
        files.set(filePath, content)
        return Promise.resolve(content)
      },
    } as unknown as App,
  }
}

describe('markdown chart client config', () => {
  it('should import the enabled components from the package exports', async () => {
    const app = await createTestApp({})

    try {
      const file = await prepareConfigFile(
        app,
        {
          chartjs: true,
          echarts: true,
          flowchart: true,
          markmap: true,
          mermaid: true,
        },
        false,
        { full: true },
      )
      const content = readFileSync(file, 'utf-8')

      expect(content).toContain('/dist/client/components/ChartJS.js')
      expect(content).toContain('/dist/client/components/ECharts.js')
      expect(content).toContain('/dist/client/components/FlowChart.js')
      expect(content).toContain('/dist/client/components/MarkMap.js')
      expect(content).toContain('/dist/client/components/Mermaid.js')
      expect(content).not.toContain('/src/client/components')
    } finally {
      app.cleanup()
    }
  })
})

describe('mermaid client config', () => {
  it('should load the full Mermaid package without registering diagrams', async () => {
    const { app, files } = createApp()

    await prepareConfigFile(app, { mermaid: true }, false, { full: true })

    const mermaidFile = files.get('markdown-chart/mermaid.js')
    const configFile = files.get('markdown-chart/config.js')

    expect(mermaidFile).toContain('import mermaid from "mermaid";')
    expect(mermaidFile).not.toContain('registerPlugins')
    expect(mermaidFile).not.toContain('diagram-')
    expect(configFile).toContain(
      'await import("@temp/markdown-chart/mermaid.js")',
    )
    expect(configFile).toContain('app.provide(mermaidLoaderKey')
    expect(configFile).toContain('app.component("Mermaid", Mermaid)')

    expectValidJS(mermaidFile!)
    expectValidJS(configFile!)
  })

  it('should lazily register only the installed diagram packages', async () => {
    const { app, files } = createApp()
    const diagrams: MermaidDiagramId[] = ['flowchart', 'class', 'quadrantChart']

    await prepareConfigFile(app, { mermaid: true }, false, {
      full: false,
      diagrams,
    })

    const mermaidFile = files.get('markdown-chart/mermaid.js')!

    expect(mermaidFile).toContain(
      'import mermaid, { registerPlugins } from "@mermaid-js/mermaid-base";',
    )

    for (const [id, packageName, exportName] of [
      ['flowchart', '@mermaid-js/diagram-flowchart', 'flowchart'],
      ['class', '@mermaid-js/diagram-class', 'classDiagram'],
      ['quadrantChart', '@mermaid-js/diagram-quadrant', 'quadrant'],
    ]) {
      expect(mermaidFile).toContain(`id: "${id}"`)
      expect(mermaidFile).toContain(`import("${packageName}")`)
      expect(mermaidFile).toContain(`module.${exportName}`)
    }

    expect(mermaidFile).toContain(
      'diagrams: ["flowchart","class","quadrantChart"]',
    )
    expect(mermaidFile).not.toContain('diagram-sequence')

    expectValidJS(mermaidFile)
  })

  it('should work with the base package when no diagram package is installed', async () => {
    const { app, files } = createApp()

    await prepareConfigFile(app, { mermaid: true }, false, {
      full: false,
      diagrams: [],
    })

    const mermaidFile = files.get('markdown-chart/mermaid.js')!

    expect(mermaidFile).toContain('registerPlugins([\n\n  ])')
    expect(mermaidFile).toContain('diagrams: []')
    expect(mermaidFile).not.toContain('import("@mermaid-js/')

    expectValidJS(mermaidFile)
  })

  it('should not generate the Mermaid config when it is disabled', async () => {
    const { app, files } = createApp()

    const configFile = await prepareConfigFile(app, {})

    expect(files.has('markdown-chart/mermaid.js')).toBe(false)
    expect(configFile).not.toContain('mermaidLoaderKey')

    expectValidJS(configFile)
  })

  it('should fail when the Mermaid status is missing', async () => {
    const { app } = createApp()

    await expect(prepareConfigFile(app, { mermaid: true })).rejects.toThrow(
      'Missing Mermaid install status',
    )
  })
})
