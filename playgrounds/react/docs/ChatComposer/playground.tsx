import { ChatComposer, IconButton } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type ChatComposerValues = {
  disabled: boolean
  leading: boolean
  maxRows: '3' | '6'
  onAttach: boolean
  placeholder: string
  trailing: boolean
}

const DEFAULT_PLACEHOLDER = 'Write a message'

function getCode(values: ChatComposerValues): string {
  const props = [
    values.disabled && 'disabled',
    values.maxRows !== '6' && `maxRows={${values.maxRows}}`,
    values.onAttach && 'onAttach={() => pickFile()}',
    values.placeholder !== DEFAULT_PLACEHOLDER && formatAttribute('placeholder', values.placeholder),
    'onSend={(text) => send(text)}'
  ].filter((prop) => typeof prop === 'string')
  const disabled = values.disabled ? ' disabled' : ''
  const slots = [
    values.leading && `  <ChatComposer.Leading>
    <IconButton aria-label="Add a link"${disabled} icon="public" />
  </ChatComposer.Leading>`,
    values.trailing && `  <ChatComposer.Trailing>
    <IconButton aria-label="Record audio"${disabled} icon="mic" />
  </ChatComposer.Trailing>`
  ].filter((slot) => typeof slot === 'string')
  const imports = slots.length ? 'ChatComposer, IconButton' : 'ChatComposer'
  const element = slots.length
    ? `${formatTag('ChatComposer', props)}\n${slots.join('\n')}\n</ChatComposer>`
    : formatTag('ChatComposer', props, true)

  return `import { ${imports} } from '@thoth-dev/grid-ds'

${element}`
}

function ChatComposerPreview(props: { values: ChatComposerValues }): ReactElement {
  const {
    disabled,
    leading,
    maxRows,
    onAttach,
    placeholder,
    trailing
  } = props.values

  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <ChatComposer
        disabled={disabled}
        maxRows={Number(maxRows)}
        placeholder={placeholder}
        onAttach={onAttach ? () => undefined : undefined}
        onSend={() => undefined}
      >
        {leading && (
          <ChatComposer.Leading>
            <IconButton
              aria-label={'Add a link'}
              disabled={disabled}
              icon={'public'}
            />
          </ChatComposer.Leading>
        )}
        {trailing && (
          <ChatComposer.Trailing>
            <IconButton
              aria-label={'Record audio'}
              disabled={disabled}
              icon={'mic'}
            />
          </ChatComposer.Trailing>
        )}
      </ChatComposer>
    </div>
  )
}

export const playground = definePlayground<ChatComposerValues>({
  controls: [
    { name: 'maxRows', options: ['3', '6'], type: 'segmented' },
    { name: 'disabled', type: 'switch' },
    { name: 'onAttach', type: 'switch' },
    { name: 'leading', type: 'switch' },
    { name: 'trailing', type: 'switch' },
    { isContent: true, name: 'placeholder', type: 'text' }
  ],
  initial: {
    disabled: false,
    leading: false,
    maxRows: '6',
    onAttach: false,
    placeholder: DEFAULT_PLACEHOLDER,
    trailing: false
  },
  preview: ChatComposerPreview,
  code: getCode
})
