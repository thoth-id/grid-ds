import { Tree } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const ITEMS = [
  {
    children: [
      { id: 'src/app.ts', label: 'app.ts' },
      { children: [{ id: 'src/lib/date.ts', label: 'date.ts' }], id: 'src/lib', label: 'lib' }
    ],
    id: 'src',
    label: 'src'
  },
  { id: 'README.md', label: 'README.md' },
  { id: 'package.json', label: 'package.json' }
]

export default function Files() {
  const [opened, setOpened] = useState('nothing')

  return (
    <div style={{ border: '1px solid var(--gds-line)', maxWidth: 320, width: '100%' }}>
      <Tree defaultExpanded={['src']} items={ITEMS} label="Project files" onSelect={(id) => setOpened(String(id))} />
      <p style={{ borderTop: '1px solid var(--gds-line)', margin: 0, padding: 8 }}>Selected: {opened}</p>
    </div>
  )
}
