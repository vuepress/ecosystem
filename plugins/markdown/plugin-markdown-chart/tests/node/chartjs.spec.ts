import { decodeData, encodeData } from '@vuepress/helper/shared'
import markdownIt from 'markdown-it'
import { describe, expect, it, vi } from 'vitest'

import { chartjs } from '../../src/node/markdown-it-plugins/chartjs.js'
import { logger } from '../../src/node/utils.js'

describe(chartjs, () => {
  const md = markdownIt({ linkify: true }).use(chartjs, {
    allowScripts: true,
    allowAll: true,
  })

  it('should resolve chartjs info with json block', () => {
    const result = md.render(
      `
::: chartjs A bar chart

\`\`\`json
{
  "type": "bar",
  "data": {
    "labels": ["Red", "Blue", "Yellow", "Green", "Purple", "Orange"],
    "datasets": [
      {
        "label": "# of Votes",
        "data": [12, 19, 3, 5, 2, 3],
        "backgroundColor": [
          "rgba(255, 99, 132, 0.2)",
          "rgba(54, 162, 235, 0.2)",
          "rgba(255, 206, 86, 0.2)",
          "rgba(75, 192, 192, 0.2)",
          "rgba(153, 102, 255, 0.2)",
          "rgba(255, 159, 64, 0.2)"
        ],
        "borderColor": [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)"
        ],
        "borderWidth": 1
      }
    ]
  },
  "options": {
    "scales": {
      "y": {
        "beginAtZero": true
      }
    }
  }
}
\`\`\`

:::
`,
      {},
    )

    expect(result).toMatch(/<ChartJS.*><\/ChartJS>/u)
    expect(result).toContain(`title="${encodeURIComponent('A bar chart')}"`)
    expect(result).not.toContain('type="')
    expect(result).toMatchSnapshot()
  })

  it('should resolve chartjs info with js block', () => {
    const result = md.render(
      `
::: chartjs A bar chart

\`\`\`js
const config = {
  type: "bar",
  data: {
    labels: ["Red", "Blue", "Yellow", "Green", "Purple", "Orange"],
    datasets: [
      {
        label: "# of Votes",
        data: [12, 19, 3, 5, 2, 3],
        backgroundColor: [
          "rgba(255, 99, 132, 0.2)",
          "rgba(54, 162, 235, 0.2)",
          "rgba(255, 206, 86, 0.2)",
          "rgba(75, 192, 192, 0.2)",
          "rgba(153, 102, 255, 0.2)",
          "rgba(255, 159, 64, 0.2)",
        ],
        borderColor: [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)",
        ],
        borderWidth: 1,
      },
    ],
  },
  options: {
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  },
};
\`\`\`

:::
`,
      {},
    )

    expect(result).toMatch(/<ChartJS.*><\/ChartJS>/u)
    expect(result).toContain(`title="${encodeURIComponent('A bar chart')}"`)
    expect(result).toContain('type="js"')
    expect(result).toMatchSnapshot()
  })

  it('should ignore other markdown blocks inside the container', () => {
    const result = md.render(
      `
::: chartjs A bar chart

Some text that is not part of the chart.

\`\`\`json
{ "type": "bar", "data": { "labels": [], "datasets": [] } }
\`\`\`

:::
`,
      {},
    )

    expect(result).toMatch(/<ChartJS[^>]*><\/ChartJS>/u)
    expect(result).not.toContain('<p>')
    expect(result).not.toContain('Some text')
    expect(result).not.toContain('<pre')
  })

  it('should ignore a chart container nested inside the container', () => {
    const result = md.render(
      `
:::: chartjs Outer

::: chartjs Inner

\`\`\`json
{ "type": "line" }
\`\`\`

:::

::::
`,
      {},
    )

    expect(result).toBe(
      `<ChartJS config="${encodeData('{}')}" title="Outer"></ChartJS>`,
    )
  })

  it('should encode an empty chart config so that the client can decode it', () => {
    const result = md.render('::: chartjs\n:::', {})

    expect(result).toBe(`<ChartJS config="${encodeData('{}')}"></ChartJS>`)
    expect(decodeData(encodeData('{}'))).toBe('{}')
  })

  it('should resolve chart info with javascript block', () => {
    const result = md.render(
      `
::: chartjs A bar chart

\`\`\`javascript
const config = {
  type: "bar",
  data: {
    labels: ["Red", "Blue", "Yellow", "Green", "Purple", "Orange"],
    datasets: [
      {
        label: "# of Votes",
        data: [12, 19, 3, 5, 2, 3],
        backgroundColor: [
          "rgba(255, 99, 132, 0.2)",
          "rgba(54, 162, 235, 0.2)",
          "rgba(255, 206, 86, 0.2)",
          "rgba(75, 192, 192, 0.2)",
          "rgba(153, 102, 255, 0.2)",
          "rgba(255, 159, 64, 0.2)",
        ],
        borderColor: [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)",
        ],
        borderWidth: 1,
      },
    ],
  },
  options: {
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  },
};
\`\`\`

:::
`,
      {},
    )

    expect(result).toMatch(/<ChartJS.*><\/ChartJS>/u)
    expect(result).toContain(`title="${encodeURIComponent('A bar chart')}"`)
    expect(result).toContain('type="js"')
    expect(result).toMatchSnapshot()
  })

  it('should resolve chart with empty title and body', () => {
    const result = md.render(
      `
::: chartjs

:::
`,
      {},
    )

    expect(result).toMatch(/<ChartJS.*><\/ChartJS>/u)
    expect(result).not.toContain('title="')
    expect(result).not.toContain('type="')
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
    const mdWithoutScripts = markdownIt({ linkify: true }).use(chartjs)
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {})

    try {
      const result = mdWithoutScripts.render(
        `
::: chartjs A bar chart

\`\`\`js
const config = {
  type: "bar",
  data: {
    labels: ["Red", "Blue", "Yellow", "Green", "Purple", "Orange"],
    datasets: [
      {
        label: "# of Votes",
        data: [12, 19, 3, 5, 2, 3],
        backgroundColor: [
          "rgba(255, 99, 132, 0.2)",
          "rgba(54, 162, 235, 0.2)",
          "rgba(255, 206, 86, 0.2)",
          "rgba(75, 192, 192, 0.2)",
          "rgba(153, 102, 255, 0.2)",
          "rgba(255, 159, 64, 0.2)",
        ],
        borderColor: [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)",
        ],
        borderWidth: 1,
      },
    ],
  },
  options: {
    scales: {
      y: {
        beginAtZero: true,
      },
    },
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
        expect.stringContaining('JavaScript in Chart.js block'),
      )
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('example.md'))
    } finally {
      warn.mockRestore()
    }
  })
})
