import { CodeEditor } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { CodeEditorProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type EditorValues = Required<Pick<CodeEditorProps, 'copy' | 'disabled' | 'lineNumbers' | 'locked'>> & {
  errorLine: boolean
}

const CONFIG = '[server]\nhost = "0.0.0.0"\nport = 8080\nworkers = 4\n'
const ERROR = 'The port is taken.'

function getCode(values: EditorValues): string {
  const props = [
    !values.copy && 'copy={false}',
    'defaultValue={CONFIG}',
    values.disabled && 'disabled',
    values.errorLine && `error="${ERROR}"`,
    values.errorLine && 'errorLine={3}',
    'label="Service settings"',
    !values.lineNumbers && 'lineNumbers={false}',
    values.locked && 'locked',
    'title="server.toml"'
  ].filter((prop) => typeof prop === 'string')

  return `import { CodeEditor } from '@thoth-dev/grid-ds'

const CONFIG = '${CONFIG.replaceAll('\n', '\\n')}'

${formatTag('CodeEditor', props, true)}`
}

function EditorPreview(props: { values: EditorValues }): ReactElement {
  const {
    copy,
    disabled,
    errorLine,
    lineNumbers,
    locked
  } = props.values

  return (
    <div style={{ maxWidth: 480, minWidth: 0, width: '100%' }}>
      <CodeEditor
        copy={copy}
        defaultValue={CONFIG}
        disabled={disabled}
        error={errorLine ? ERROR : undefined}
        errorLine={errorLine ? 3 : undefined}
        label={'Service settings'}
        lineNumbers={lineNumbers}
        locked={locked}
        title={'server.toml'}
      />
    </div>
  )
}

export const playground = definePlayground<EditorValues>({
  controls: [
    { name: 'lineNumbers', type: 'switch' },
    { name: 'copy', type: 'switch' },
    { name: 'errorLine', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    copy: true,
    disabled: false,
    errorLine: false,
    lineNumbers: true,
    locked: false
  },
  isSingleTheme: true,
  preview: EditorPreview,
  code: getCode
})
