import { CodeEditor } from '@thoth-dev/grid-ds'
import { Fragment } from 'react'

const CONFIG = '# Connections\n[database]\npool = 10\n# Seconds\ntimeout = 30\n'

function highlight(code: string) {
  return code.split('\n').map((line, index) => (
    <Fragment key={index}>
      {index > 0 && '\n'}
      {line.startsWith('#') ? <span className="gds-muted">{line}</span> : line}
    </Fragment>
  ))
}

export default function HighlightedComments() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <CodeEditor
        defaultValue={CONFIG}
        highlight={highlight}
        label="Database"
        title="database.toml"
      />
    </div>
  )
}
