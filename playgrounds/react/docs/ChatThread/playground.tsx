import { ChatThread } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type ChatThreadValues = {
  empty: boolean
  footer: boolean
  height: '240' | '360'
  maxWidth: boolean
}

const MESSAGES = [
  { author: 'Camila Rocha', id: 1, text: 'Is Thursday still good?', time: '2026-03-12T09:12' },
  { id: 2, own: true, text: 'Yes, 10 works.', time: '2026-03-12T09:13' }
]

function getCode(values: ChatThreadValues): string {
  const props = [
    values.height !== '360' && `height={${values.height}}`,
    values.maxWidth && 'maxWidth={360}',
    values.empty ? 'messages={[]}' : 'messages={MESSAGES}'
  ].filter((prop) => typeof prop === 'string')
  const parts = [
    values.empty && `  <ChatThread.Empty>
    <p>No messages yet.</p>
  </ChatThread.Empty>`,
    values.footer && `  <ChatThread.Footer>
    <span role="status">Camila is typing</span>
  </ChatThread.Footer>`
  ].filter((part) => typeof part === 'string')
  const element = parts.length
    ? `${formatTag('ChatThread', props)}\n${parts.join('\n')}\n</ChatThread>`
    : formatTag('ChatThread', props, true)
  const messages = values.empty
    ? ''
    : `const MESSAGES = [
  {
    author: 'Camila Rocha',
    id: 1,
    text: 'Is Thursday still good?',
    time: '2026-03-12T09:12'
  },
  { id: 2, own: true, text: 'Yes, 10 works.', time: '2026-03-12T09:13' }
]

`

  return `import { ChatThread } from '@thoth-dev/grid-ds'

${messages}${element}`
}

function ChatThreadPreview(props: { values: ChatThreadValues }): ReactElement {
  const {
    empty,
    footer,
    height,
    maxWidth
  } = props.values

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <ChatThread
        height={Number(height)}
        maxWidth={maxWidth ? 360 : undefined}
        messages={empty ? [] : MESSAGES}
      >
        {empty && (
          <ChatThread.Empty>
            <p>{'No messages yet.'}</p>
          </ChatThread.Empty>
        )}
        {footer && (
          <ChatThread.Footer>
            <span role={'status'}>
              {'Camila is typing'}
            </span>
          </ChatThread.Footer>
        )}
      </ChatThread>
    </div>
  )
}

export const playground = definePlayground<ChatThreadValues>({
  controls: [
    { name: 'height', options: ['240', '360'], type: 'segmented' },
    { name: 'maxWidth', type: 'switch' },
    { isContent: true, name: 'footer', type: 'switch' },
    { isContent: true, name: 'empty', type: 'switch' }
  ],
  initial: {
    empty: false,
    footer: false,
    height: '240',
    maxWidth: false
  },
  isSingleTheme: true,
  preview: ChatThreadPreview,
  code: getCode
})
