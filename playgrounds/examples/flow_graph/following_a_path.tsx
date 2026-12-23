import { FlowGraph } from '@thoth-dev/grid-ds'
import type { FlowColumn, FlowEdge, FlowNode } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const COLUMNS: FlowColumn[] = [
  { id: 'app', label: 'Apps' },
  { id: 'svc', label: 'Services' },
  { id: 'data', label: 'Stores' }
]

const NODES: FlowNode[] = [
  { id: 'web', column: 'app', title: 'Web app' },
  { id: 'mobile', column: 'app', title: 'Mobile app' },
  { id: 'api', column: 'svc', title: 'API' },
  { id: 'worker', column: 'svc', title: 'Worker' },
  { id: 'db', column: 'data', title: 'Database' },
  { id: 'files', column: 'data', title: 'File storage' }
]

const EDGES: FlowEdge[] = [
  { from: 'web', to: 'api' },
  { from: 'mobile', to: 'api' },
  { from: 'web', to: 'worker' },
  { from: 'api', to: 'db' },
  { from: 'worker', to: 'db' },
  { from: 'worker', to: 'files' }
]

export default function FollowingAPath() {
  const [selected, setSelected] = useState<string | null>('worker')
  const node = NODES.find((item) => item.id === selected)

  return (
    <div style={{ height: 216, width: '100%' }}>
      <FlowGraph
        columns={COLUMNS}
        edges={EDGES}
        label="Services"
        nodes={NODES}
        selected={selected}
        onSelect={setSelected}
      />
      <p>Selected: {node ? node.title : 'nothing'}</p>
    </div>
  )
}
