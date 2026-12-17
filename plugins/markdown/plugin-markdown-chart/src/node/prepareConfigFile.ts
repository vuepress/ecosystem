import { getModulePath } from '@vuepress/helper'
import type { App } from 'vuepress/core'

import type {
  MermaidDiagramId,
  MermaidInstallStatus,
} from '../shared/mermaid.js'
import { MERMAID_DIAGRAM_PACKAGES } from '../shared/mermaid.js'
import { PLUGIN_NAME } from './utils.js'

// These diagram modules do not use their package id as their export name.
const MERMAID_DIAGRAM_EXPORTS: Partial<Record<MermaidDiagramId, string>> = {
  class: 'classDiagram',
  quadrantChart: 'quadrant',
}

const prepareMermaidFile = (status: MermaidInstallStatus): string => {
  if (status.full) {
    return `\
import mermaid from "mermaid";

let promise;

export const loadMermaid = () => {
  promise ??= Promise.resolve({ mermaid });

  return promise;
};
`
  }

  const loaders = status.diagrams.map(
    (id) => `    {
      id: ${JSON.stringify(id)},
      loader: () =>
        import(${JSON.stringify(MERMAID_DIAGRAM_PACKAGES[id])}).then(
          (module) => module.${MERMAID_DIAGRAM_EXPORTS[id] ?? id},
        ),
    },`,
  )

  return `\
import mermaid, { registerPlugins } from "@mermaid-js/mermaid-base";

let promise;

export const loadMermaid = () => {
  promise ??= registerPlugins([
${loaders.join('\n')}
  ]).then(() => ({
    mermaid,
    diagrams: ${JSON.stringify(status.diagrams)},
  }));

  return promise;
};
`
}

export const prepareConfigFile = async (
  app: App,
  status: Record<string, boolean>,
  markmapMathInstalled = false,
  mermaidStatus?: MermaidInstallStatus,
): Promise<string> => {
  const imports = new Set<string>()
  const enhances = new Set<string>()

  if (status.chartjs) {
    imports.add(
      `import ChartJS from "${getModulePath(`${PLUGIN_NAME}/client/components/ChartJS.js`, import.meta)}";`,
    )
    enhances.add(`app.component("ChartJS", ChartJS)`)
  }

  if (status.echarts) {
    imports.add(
      `import ECharts from "${getModulePath(`${PLUGIN_NAME}/client/components/ECharts.js`, import.meta)}";`,
    )
    enhances.add(`app.component("ECharts", ECharts);`)
  }

  if (status.flowchart) {
    imports.add(
      `import FlowChart from "${getModulePath(`${PLUGIN_NAME}/client/components/FlowChart.js`, import.meta)}";`,
    )

    enhances.add(`app.component("FlowChart", FlowChart);`)
  }

  if (status.markmap) {
    if (markmapMathInstalled) {
      // The math packages stay optional, so the plugins are only imported and
      // provided when they are installed.
      //
      // 数学公式包是可选的，因此只有在它们已安装时才会导入并注入插件。
      imports.add(
        `import MarkMap, { markmapMathKey } from "${getModulePath(`${PLUGIN_NAME}/client/components/MarkMap.js`, import.meta)}";`,
      )
      imports.add(
        `import { mathContent, remarkMath } from ${JSON.stringify(getModulePath('@markmap/plugin-math', import.meta))};`,
      )
      imports.add(
        `import { defaultContentPlugins } from ${JSON.stringify(getModulePath('@markmap/render', import.meta))};`,
      )
      enhances.add(
        `app.provide(markmapMathKey, {
  contentPlugins: [...defaultContentPlugins, mathContent],
  parsePlugins: [remarkMath],
});`,
      )
    } else {
      imports.add(
        `import MarkMap from "${getModulePath(`${PLUGIN_NAME}/client/components/MarkMap.js`, import.meta)}";`,
      )
    }

    enhances.add(`app.component("MarkMap", MarkMap);`)
  }

  if (status.mermaid) {
    if (!mermaidStatus) throw new Error('Missing Mermaid install status')

    await app.writeTemp(
      'markdown-chart/mermaid.js',
      prepareMermaidFile(mermaidStatus),
    )

    imports.add(
      `import Mermaid, { mermaidLoaderKey } from "${getModulePath(`${PLUGIN_NAME}/client/components/Mermaid.js`, import.meta)}";`,
    )
    enhances.add(`app.provide(mermaidLoaderKey, async () => {
  const { loadMermaid } = await import("@temp/markdown-chart/mermaid.js");
  return loadMermaid();
});`)
    enhances.add(`app.component("Mermaid", Mermaid);`)
  }

  return app.writeTemp(
    `markdown-chart/config.js`,
    `\
import { defineClientConfig } from "vuepress/client";
${[...imports.values()].join('\n')}

export default defineClientConfig({
  enhance: ({ app }) => {
${Array.from(enhances.values(), (item) =>
  item.split('\n').map((line) => `    ${line}`),
)
  .flat()
  .join('\n')}
  },
});
`,
  )
}
