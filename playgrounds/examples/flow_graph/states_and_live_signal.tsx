import { FlowGraph } from '@thoth-dev/grid-ds'
import type {
  FlowColumn,
  FlowEdge,
  FlowLegendItem,
  FlowNode
} from '@thoth-dev/grid-ds'

const COLUMNS: FlowColumn[] = [
  { id: 'in', label: 'Inputs' },
  { id: 'mx', label: 'Mix' },
  { id: 'out', label: 'Outputs' }
]

const NODES: FlowNode[] = [
  {
    id: 'mic',
    column: 'in',
    title: 'Microphone',
    subtitle: 'Clipping',
    tone: 'danger'
  },
  { id: 'line', column: 'in', title: 'Line in', subtitle: 'Peak -12 dB' },
  {
    id: 'main',
    column: 'mx',
    title: 'Main mix',
    subtitle: 'Near limit',
    tone: 'warning'
  },
  {
    id: 'stream',
    column: 'out',
    title: 'Stream',
    subtitle: 'Live',
    tone: 'success'
  },
  {
    id: 'record',
    column: 'out',
    title: 'Recording',
    subtitle: 'Off',
    tone: 'muted'
  }
]

const EDGES: FlowEdge[] = [
  { from: 'mic', to: 'main', tone: 'danger' },
  { from: 'line', to: 'main', animated: true },
  { from: 'main', to: 'stream', animated: true },
  { from: 'main', to: 'record', style: 'dashed', tone: 'muted' }
]

const LEGEND: FlowLegendItem[] = [
  { label: 'Signal' },
  { label: 'Clipping', tone: 'danger' },
  { label: 'Off', style: 'dashed', tone: 'muted' }
]

export default function StatesAndLiveSignal() {
  return (
    <div style={{ height: 240, width: '100%' }}>
      <FlowGraph
        columns={COLUMNS}
        edges={EDGES}
        label="Signal states"
        legend={LEGEND}
        nodes={NODES}
      />
    </div>
  )
}
