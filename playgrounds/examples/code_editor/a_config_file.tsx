import { CodeEditor } from '@thoth-dev/grid-ds'

const CONFIG = '[server]\nhost = "0.0.0.0"\nport = 8080\nworkers = 4\n'

export default function AConfigFile() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <CodeEditor
        defaultValue={CONFIG}
        hint="Tab indents. Press Esc, then Tab, to leave the field."
        label="Service settings"
        maxRows={10}
        title="server.toml"
      />
    </div>
  )
}
