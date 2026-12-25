/**
 * Mermaid's first-party diagram ids and the packages that provide them
 *
 * Mermaid 的一方图表 ID 及其提供包
 */
export const MERMAID_DIAGRAM_PACKAGES = {
  flowchart: '@mermaid-js/diagram-flowchart',
  mindmap: '@mermaid-js/diagram-mindmap',
  architecture: '@mermaid-js/diagram-architecture',
  agentflow: '@mermaid-js/diagram-agentflow',
  c4: '@mermaid-js/diagram-c4',
  kanban: '@mermaid-js/diagram-kanban',
  class: '@mermaid-js/diagram-class',
  er: '@mermaid-js/diagram-er',
  gantt: '@mermaid-js/diagram-gantt',
  info: '@mermaid-js/diagram-info',
  pie: '@mermaid-js/diagram-pie',
  requirement: '@mermaid-js/diagram-requirement',
  sequence: '@mermaid-js/diagram-sequence',
  timeline: '@mermaid-js/diagram-timeline',
  gitGraph: '@mermaid-js/diagram-gitgraph',
  state: '@mermaid-js/diagram-state',
  journey: '@mermaid-js/diagram-journey',
  quadrantChart: '@mermaid-js/diagram-quadrant',
  sankey: '@mermaid-js/diagram-sankey',
  packet: '@mermaid-js/diagram-packet',
  xychart: '@mermaid-js/diagram-xychart',
  block: '@mermaid-js/diagram-block',
  eventmodeling: '@mermaid-js/diagram-eventmodeling',
  treeView: '@mermaid-js/diagram-treeview',
  radar: '@mermaid-js/diagram-radar',
  ishikawa: '@mermaid-js/diagram-ishikawa',
  treemap: '@mermaid-js/diagram-treemap',
  railroad: '@mermaid-js/diagram-railroad',
  venn: '@mermaid-js/diagram-venn',
  wardley: '@mermaid-js/diagram-wardley',
  cynefin: '@mermaid-js/diagram-cynefin',
  usecase: '@mermaid-js/diagram-usecase',
  json: '@mermaid-js/diagram-json',
  zenuml: '@mermaid-js/diagram-zenuml',
} as const

/**
 * Mermaid's first-party diagram ids
 *
 * Mermaid 的一方图表 ID
 */
export type MermaidDiagramId = keyof typeof MERMAID_DIAGRAM_PACKAGES

/**
 * Diagram types returned by `mermaid.detectType()` mapped to package ids
 *
 * `mermaid.detectType()` 返回的图表类型到包 ID 的映射
 */
export const MERMAID_DIAGRAM_TYPE_IDS: Readonly<
  Record<string, MermaidDiagramId>
> = {
  'flowchart-elk': 'flowchart',
  'flowchart': 'flowchart',
  'flowchart-v2': 'flowchart',
  'graph': 'flowchart',
  'swimlane': 'flowchart',
  'mindmap': 'mindmap',
  'architecture': 'architecture',
  'agentflow': 'agentflow',
  'c4': 'c4',
  'c4beta': 'c4',
  'kanban': 'kanban',
  'class': 'class',
  'classDiagram': 'class',
  'classDiagram-v2': 'class',
  'er': 'er',
  'gantt': 'gantt',
  'info': 'info',
  'pie': 'pie',
  'requirement': 'requirement',
  'sequence': 'sequence',
  'timeline': 'timeline',
  'gitGraph': 'gitGraph',
  'gitgraph': 'gitGraph',
  'state': 'state',
  'stateDiagram': 'state',
  'stateDiagram-v2': 'state',
  'journey': 'journey',
  'quadrantChart': 'quadrantChart',
  'quadrant': 'quadrantChart',
  'sankey': 'sankey',
  'packet': 'packet',
  'xychart': 'xychart',
  'block': 'block',
  'eventmodeling': 'eventmodeling',
  'treeView': 'treeView',
  'treeview': 'treeView',
  'radar': 'radar',
  'ishikawa': 'ishikawa',
  'treemap': 'treemap',
  'railroad': 'railroad',
  'railroadEbnf': 'railroad',
  'railroadAbnf': 'railroad',
  'railroadPeg': 'railroad',
  'venn': 'venn',
  'wardley': 'wardley',
  'cynefin': 'cynefin',
  'usecase': 'usecase',
  'json': 'json',
  'yaml': 'json',
  'zenuml': 'zenuml',
}

/**
 * Installed Mermaid runtime information
 *
 * 已安装的 Mermaid 运行时信息
 */
export type MermaidInstallStatus =
  | { full: true }
  | { full: false; diagrams: MermaidDiagramId[] }
