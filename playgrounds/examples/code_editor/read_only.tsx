import { CodeEditor } from '@thoth-dev/grid-ds'

const PORTS = 'port = 8080\nworkers = 4\n'

export default function ReadOnly() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <CodeEditor
        defaultValue={PORTS}
        hint="Set by your plan."
        label="Ports"
        lineNumbers={false}
        locked
        minRows={2}
        title="ports.toml"
      />
    </div>
  )
}
