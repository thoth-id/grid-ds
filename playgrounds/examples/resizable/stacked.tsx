import { Resizable, ResizablePanel } from '@thoth-dev/grid-ds'

export default function Stacked() {
  return (
    <div style={{ height: 240, width: '100%' }}>
      <Resizable direction="vertical">
        <ResizablePanel defaultSize={65} minSize={20} label="editor">
          <div style={{ padding: 12 }}>Editor</div>
        </ResizablePanel>
        <ResizablePanel defaultSize={35} minSize={15} label="terminal">
          <div style={{ padding: 12 }}>Terminal</div>
        </ResizablePanel>
      </Resizable>
    </div>
  )
}
