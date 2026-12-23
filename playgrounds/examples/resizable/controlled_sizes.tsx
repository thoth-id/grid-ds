import { Button, Resizable, ResizablePanel } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function ControlledSizes() {
  const [sizes, setSizes] = useState([30, 70])

  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start', width: '100%' }}>
      <div style={{ height: 160, width: '100%' }}>
        <Resizable sizes={sizes} onLayout={setSizes}>
          <ResizablePanel label="files">
            <div style={{ padding: 12 }}>Files</div>
          </ResizablePanel>
          <ResizablePanel label="editor">
            <div style={{ padding: 12 }}>Editor</div>
          </ResizablePanel>
        </Resizable>
      </div>
      <span>Files {Math.round(sizes[0])}%, editor {Math.round(sizes[1])}%.</span>
      <Button onClick={() => setSizes([30, 70])}>Reset sizes</Button>
    </div>
  )
}
