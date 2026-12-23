import { Resizable, ResizablePanel } from '@thoth-dev/grid-ds'

export default function Nested() {
  return (
    <div style={{ height: 260, width: '100%' }}>
      <Resizable>
        <ResizablePanel defaultSize={25} label="files">
          <div style={{ padding: 12 }}>Files</div>
        </ResizablePanel>
        <ResizablePanel defaultSize={75}>
          <Resizable direction="vertical">
            <ResizablePanel defaultSize={65} label="editor">
              <div style={{ padding: 12 }}>Editor</div>
            </ResizablePanel>
            <ResizablePanel label="terminal">
              <div style={{ padding: 12 }}>Terminal</div>
            </ResizablePanel>
          </Resizable>
        </ResizablePanel>
      </Resizable>
    </div>
  )
}
