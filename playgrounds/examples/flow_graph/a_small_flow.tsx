import { FlowGraph } from '@thoth-dev/grid-ds'
import type {
  FlowColumn,
  FlowEdge,
  FlowLegendItem,
  FlowNode
} from '@thoth-dev/grid-ds'

const COLUMNS: FlowColumn[] = [
  { id: 'in', label: 'Inputs' },
  { id: 'ch', label: 'Channels' },
  { id: 'out', label: 'Outputs' }
]

const NODES: FlowNode[] = [
  {
    id: 'mic',
    column: 'in',
    title: 'Microphone',
    subtitle: 'Built-in',
    icon: 'mic'
  },
  {
    id: 'browser',
    column: 'in',
    title: 'Browser',
    subtitle: 'App',
    icon: 'public'
  },
  {
    id: 'music',
    column: 'in',
    title: 'Music',
    subtitle: 'App',
    icon: 'music_note'
  },
  {
    id: 'voice',
    column: 'ch',
    title: 'Voice',
    subtitle: '1 input',
    icon: 'chat_bubble'
  },
  {
    id: 'media',
    column: 'ch',
    title: 'Media',
    subtitle: '2 inputs',
    icon: 'graphic_eq'
  },
  {
    id: 'speakers',
    column: 'out',
    title: 'Speakers',
    subtitle: 'Master 100%',
    icon: 'speaker'
  },
  {
    id: 'stream',
    column: 'out',
    title: 'Stream',
    subtitle: 'Master 0%',
    icon: 'sensors',
    tone: 'muted'
  }
]

const EDGES: FlowEdge[] = [
  { from: 'mic', to: 'voice' },
  { from: 'browser', to: 'media' },
  { from: 'music', to: 'media' },
  { from: 'voice', to: 'speakers' },
  { from: 'media', to: 'speakers' },
  { from: 'voice', to: 'stream', style: 'dashed', tone: 'muted' },
  { from: 'media', to: 'stream', style: 'dashed', tone: 'muted' }
]

const LEGEND: FlowLegendItem[] = [
  { label: 'Active send' },
  { label: 'Muted or at 0%', style: 'dashed', tone: 'muted' }
]

export default function ASmallFlow() {
  return (
    <div style={{ height: 280, width: '100%' }}>
      <FlowGraph
        columns={COLUMNS}
        edges={EDGES}
        label="Audio routing"
        legend={LEGEND}
        nodes={NODES}
      />
    </div>
  )
}
