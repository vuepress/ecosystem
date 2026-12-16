import { readFileSync } from 'node:fs'

import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { prepareConfigFile } from '../../src/node/prepareConfigFile.js'

describe('markdown chart client config', () => {
  it('should import the enabled components from the package exports', async () => {
    const app = await createTestApp({})

    try {
      const file = await prepareConfigFile(app, {
        chartjs: true,
        echarts: true,
        flowchart: true,
        markmap: true,
        mermaid: true,
      })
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
