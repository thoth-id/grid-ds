import { FlowGraph, SegmentedControl } from '@thoth-dev/grid-ds'
import type { FlowColumn, FlowEdge, FlowNode } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const COLUMNS: FlowColumn[] = [
  { id: 'in', label: 'Inputs' },
  { id: 'mx', label: 'Mixes' },
  { id: 'out', label: 'Outputs' }
]

const AUDIO_NODES: FlowNode[] = [
  { id: 'mic', column: 'in', title: 'Microphone' },
  { id: 'music', column: 'in', title: 'Music' },
  { id: 'call', column: 'mx', title: 'Call' },
  { id: 'me', column: 'mx', title: 'Me' },
  { id: 'headset', column: 'out', title: 'Headset' },
  { id: 'mixer', column: 'out', title: 'Mixer mic' }
]

const AUDIO_EDGES: FlowEdge[] = [
  { from: 'mic', to: 'call' },
  { from: 'music', to: 'call', style: 'dashed', tone: 'muted' },
  { from: 'music', to: 'me' },
  { from: 'me', to: 'headset' },
  { from: 'call', to: 'mixer' }
]

const VIDEO_NODES: FlowNode[] = [
  { id: 'cam', column: 'in', title: 'Camera' },
  { id: 'screen', column: 'in', title: 'Screen' },
  { id: 'call', column: 'mx', title: 'Call' },
  { id: 'virtual', column: 'out', title: 'Virtual camera' }
]

const VIDEO_EDGES: FlowEdge[] = [
  { from: 'cam', to: 'call' },
  { from: 'screen', to: 'call' },
  { from: 'call', to: 'virtual' }
]

const VIEWS = [
  { label: 'Audio', value: 'audio' },
  { label: 'Video', value: 'video' }
]

export default function SwitchingViews() {
  const [view, setView] = useState('audio')
  const [selected, setSelected] = useState<string | null>(null)
  const isAudio = view === 'audio'

  function onViewChange(value: string): void {
    setView(value)
    setSelected(null)
  }

  return (
    <div style={{ height: 248, width: '100%' }}>
      <FlowGraph
        actions={(
          <SegmentedControl
            items={VIEWS}
            label="Signal"
            value={view}
            onValueChange={onViewChange}
          />
        )}
        columns={COLUMNS}
        description="Select a node to follow its path."
        edges={isAudio ? AUDIO_EDGES : VIDEO_EDGES}
        nodes={isAudio ? AUDIO_NODES : VIDEO_NODES}
        selected={selected}
        title="Routing"
        onSelect={setSelected}
      />
    </div>
  )
}
