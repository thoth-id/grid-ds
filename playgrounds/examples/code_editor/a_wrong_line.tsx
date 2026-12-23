import { CodeEditor } from '@thoth-dev/grid-ds'

const CONFIG = '[server]\nhost = "0.0.0.0"\nport = 80 80\nworkers = 4\n'

export default function AWrongLine() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <CodeEditor
        copy={false}
        defaultValue={CONFIG}
        error='Invalid number "80 80".'
        errorLine={3}
        label="Broken settings"
        title="broken.toml"
      />
    </div>
  )
}
