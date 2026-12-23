import { Resizable, ResizablePanel } from '@thoth-dev/grid-ds'

export default function SideBySide() {
  return (
    <div style={{ height: 200, width: '100%' }}>
      <Resizable>
        <ResizablePanel defaultSize={30} minSize={20} maxSize={50} label="files">
          <div style={{ padding: 12 }}>Files</div>
        </ResizablePanel>
        <ResizablePanel label="editor">
          <div style={{ padding: 12 }}>Editor</div>
        </ResizablePanel>
      </Resizable>
    </div>
  )
}
