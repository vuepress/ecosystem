import markdownIt from 'markdown-it'
import { describe, expect, it, vi } from 'vitest'

import { echarts } from '../../src/node/markdown-it-plugins/echarts.js'
import { logger } from '../../src/node/utils.js'

describe(echarts, () => {
  const md = markdownIt({ linkify: true }).use(echarts, {
    allowScripts: true,
    allowAll: true,
  })

  it('should resolve echarts container with json block', () => {
    const result = md.render(
      `
::: echarts A line chart

\`\`\`json
{
  'xAxis': {
    'type': 'category',
    'data': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  'yAxis': {
    'type': 'value'
  },
  'series': [
    {
      'data': [150, 230, 224, 218, 135, 147, 260],
      'type': 'line'
    }
  ]
}
\`\`\`

:::
`,
      {},
    )

    expect(result).toMatch(/<ECharts.*><\/ECharts>/u)
    expect(result).toContain(`title="${encodeURIComponent('A line chart')}"`)
    expect(result).not.toContain('type=""')
    expect(result).toMatchSnapshot()
  })

  it('should resolve echarts container with js block', () => {
    const result = md.render(
      `
::: echarts A line chart

\`\`\`js
const option = {
  xAxis: {
    type: "category",
    data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  yAxis: {
    type: "value",
  },
  series: [
    {
      data: [150, 230, 224, 218, 135, 147, 260],
      type: "line",
    },
  ],
};
\`\`\`

:::
`,
      {},
    )

    expect(result).toMatch(/<ECharts.*><\/ECharts>/u)
    expect(result).toContain(`title="${encodeURIComponent('A line chart')}"`)
    expect(result).toContain('type="js"')
    expect(result).toMatchSnapshot()
  })

  it('should ignore other markdown blocks inside the container', () => {
    const result = md.render(
      `
::: echarts A line chart

Some text that is not part of the chart.

\`\`\`json
{ "series": [] }
\`\`\`

:::
`,
      {},
    )

    expect(result).toMatch(/<ECharts[^>]*><\/ECharts>/u)
    expect(result).not.toContain('<p>')
    expect(result).not.toContain('Some text')
    expect(result).not.toContain('<pre')
  })

  it('should ignore a chart container nested inside the container', () => {
    const result = md.render(
      `
:::: echarts Outer

::: echarts Inner

\`\`\`json
{ "series": [] }
\`\`\`

:::

::::
`,
      {},
    )

    expect(result).toMatch(
      /^<ECharts config="[^"]*" title="Outer"><\/ECharts>$/u,
    )
    expect(result).not.toContain('Inner')
  })

  it('should keep colons in the fence title', () => {
    const result = md.render(
      `
\`\`\`echarts:Top: 10
{ "series": [] }
\`\`\`
`,
      {},
    )

    expect(result).toContain(`title="${encodeURIComponent('Top: 10')}"`)
  })

  it('should resolve echarts container with javascript block', () => {
    const result = md.render(
      `
::: echarts A line chart

\`\`\`javascript
const option = {
  xAxis: {
    type: "category",
    data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  yAxis: {
    type: "value",
  },
  series: [
    {
      data: [150, 230, 224, 218, 135, 147, 260],
      type: "line",
    },
  ],
};
\`\`\`

:::
`,
      {},
    )

    expect(result).toMatch(/<ECharts.*><\/ECharts>/u)
    expect(result).toContain(`title="${encodeURIComponent('A line chart')}"`)
    expect(result).toContain('type="js"')
    expect(result).toMatchSnapshot()
  })

  it('should resolve echarts container with empty title and body', () => {
    const result = md.render(
      `
::: echarts

:::
`,
      {},
    )

    expect(result).toMatch(/<ECharts.*><\/ECharts>/u)
    expect(result).not.toContain('title="')
    expect(result).not.toContain('type=""')
    expect(result).toMatchSnapshot()
  })

  it('should resolve echarts fence', () => {
    const result = md.render(
      `
\`\`\`echarts:A line chart
{
  'xAxis': {
    'type': 'category',
    'data': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  'yAxis': {
    'type': 'value'
  },
  'series': [
    {
      'data': [150, 230, 224, 218, 135, 147, 260],
      'type': 'line'
    }
  ]
}
\`\`\`
`,
      {},
    )

    expect(result).toMatch(/<ECharts.*><\/ECharts>/u)
    expect(result).toContain(`title="${encodeURIComponent('A line chart')}"`)
    expect(result).not.toContain('type=""')
    expect(result).toMatchSnapshot()
  })

  it('should resolve echarts fence with empty title and body', () => {
    const result = md.render(
      `
\`\`\`echarts
\`\`\`
`,
      {},
    )

    expect(result).toMatch(/<ECharts.*><\/ECharts>/u)
    expect(result).not.toContain('title="')
    expect(result).not.toContain('type=""')
    expect(result).toMatchSnapshot()
  })

  it('should not break markdown fence', () => {
    const result = md.render(
      `
\`\`\`js
const a = 1;
\`\`\`
`,
      {},
    )

    expect(result).toMatch(/<pre.*>[\s\S]*<\/pre>/u)
    expect(result).toMatchSnapshot()
  })

  it('should remove unsafe script block by default', () => {
    const mdWithoutScripts = markdownIt({ linkify: true }).use(echarts)
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {})

    try {
      const result = mdWithoutScripts.render(
        `
::: echarts A bar chart

\`\`\`js
const option = {
  xAxis: {
    type: "category",
    data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  yAxis: {
    type: "value",
  },
  series: [
    {
      data: [150, 230, 224, 218, 135, 147, 260],
      type: "line",
    },
  ],
  tooltip: {
    trigger: "axis",
  },
};
\`\`\`

:::
`,

        { filePathRelative: 'example.md' },
      )

      expect(result).toBe('')
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('JavaScript in echarts block'),
      )
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('example.md'))
    } finally {
      warn.mockRestore()
    }
  })
})
