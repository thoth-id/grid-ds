import { FlowGraph } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type {
  FlowColumn,
  FlowEdge,
  FlowLegendItem,
  FlowNode
} from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { ReactElement } from 'react'

type GraphValues = {
  align: NonNullable<FlowColumn['align']>
  animated: boolean
  header: boolean
  legend: boolean
  selected: 'mic' | 'none' | 'voice'
}

const NODES: FlowNode[] = [
  { id: 'mic', column: 'in', title: 'Microphone' },
  { id: 'browser', column: 'in', title: 'Browser' },
  { id: 'music', column: 'in', title: 'Music' },
  { id: 'voice', column: 'out', title: 'Voice' },
  { id: 'media', column: 'out', title: 'Media' }
]

const LEGEND: FlowLegendItem[] = [
  { label: 'Active send' },
  { label: 'Muted', style: 'dashed', tone: 'muted' }
]

function getColumns(values: GraphValues): FlowColumn[] {
  const align = values.align === 'start' ? values.align : undefined

  return [
    { align, id: 'in', label: 'Inputs' },
    { align, id: 'out', label: 'Channels' }
  ]
}

function getEdges(values: GraphValues): FlowEdge[] {
  return [
    { animated: values.animated, from: 'mic', to: 'voice' },
    { from: 'browser', to: 'media' },
    { from: 'music', to: 'media' },
    { from: 'music', style: 'dashed', to: 'voice', tone: 'muted' }
  ]
}

function formatObject(item: object): string {
  const fields = Object.entries(item)
    .filter(([, value]) => value !== undefined && value !== false)
    .map(([key, value]) => `${key}: ${typeof value === 'string' ? `'${value}'` : String(value)}`)

  return `  { ${fields.join(', ')} }`
}

function formatList(name: string, type: string, items: object[]): string {
  return `const ${name}: ${type}[] = [\n${items.map(formatObject).join(',\n')}\n]`
}

function getCode(values: GraphValues): string {
  const props = [
    'columns={COLUMNS}',
    values.selected !== 'none' && `defaultSelected="${values.selected}"`,
    values.header && 'description="Select a node to follow its path."',
    'edges={EDGES}',
    values.legend && 'legend={LEGEND}',
    'nodes={NODES}',
    values.header && 'title="Routing"'
  ].filter((prop) => typeof prop === 'string')
  const types = ['FlowColumn', 'FlowEdge', values.legend && 'FlowLegendItem', 'FlowNode']
    .filter((type) => typeof type === 'string')
  const lists = [
    formatList('COLUMNS', 'FlowColumn', getColumns(values)),
    formatList('NODES', 'FlowNode', NODES),
    formatList('EDGES', 'FlowEdge', getEdges(values)),
    values.legend && formatList('LEGEND', 'FlowLegendItem', LEGEND)
  ].filter((list) => typeof list === 'string')

  return `import { FlowGraph } from '@thoth-dev/grid-ds'
import type {
  ${types.join(',\n  ')}
} from '@thoth-dev/grid-ds'

${lists.join('\n\n')}

${formatTag('FlowGraph', props, true)}`
}

function GraphDemo(props: { values: GraphValues }): ReactElement {
  const {
    values
  } = props
  const first = values.selected === 'none' ? null : values.selected
  const [selected, setSelected] = useState<string | null>(first)

  return (
    <div style={{ height: 340, width: '100%' }}>
      <FlowGraph
        columns={getColumns(values)}
        description={values.header ? 'Select a node to follow its path.' : undefined}
        edges={getEdges(values)}
        legend={values.legend ? LEGEND : undefined}
        nodes={NODES}
        selected={selected}
        title={values.header ? 'Routing' : undefined}
        onSelect={setSelected}
      />
    </div>
  )
}

function GraphPreview(props: { values: GraphValues }): ReactElement {
  const {
    values
  } = props

  return (
    // A click selects a card, so a new start needs a new element.
    <GraphDemo
      key={values.selected}
      values={values}
    />
  )
}

export const playground = definePlayground<GraphValues>({
  controls: [
    { name: 'align', options: ['center', 'start'], type: 'segmented' },
    { name: 'selected', options: ['none', 'mic', 'voice'], type: 'segmented' },
    { name: 'header', type: 'switch' },
    { name: 'legend', type: 'switch' },
    { name: 'animated', type: 'switch' }
  ],
  initial: {
    align: 'center',
    animated: false,
    header: false,
    legend: true,
    selected: 'none'
  },
  isSingleTheme: true,
  preview: GraphPreview,
  code: getCode
})
