import { Button, NotificationPrompt } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { NotificationPromptProps, NotificationPromptState } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type NotificationPromptValues = Required<
  Pick<NotificationPromptProps, 'description' | 'platform' | 'state' | 'title'>
>

// state and platform are left out: they are only for previews and tests.
function getCode(values: NotificationPromptValues): string {
  const isDefault = values.state === 'default'
  const props = [
    isDefault && values.description !== '' && formatAttribute('description', values.description),
    isDefault && values.title !== '' && formatAttribute('title', values.title)
  ].filter((prop) => typeof prop === 'string')

  return `import { NotificationPrompt } from '@thoth-dev/grid-ds'

${formatTag('NotificationPrompt', props, true)}`
}

function Prompt(props: { values: NotificationPromptValues }): ReactElement {
  const {
    description,
    platform,
    title,
    state: initialState
  } = props.values
  const [state, setState] = useState<NotificationPromptState>(initialState)
  const [round, setRound] = useState(0)

  function reset(): void {
    setState(initialState)
    setRound(round + 1)
  }

  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 390, width: '100%' }}>
      <NotificationPrompt
        key={round}
        description={description || undefined}
        platform={platform}
        state={state}
        title={title || undefined}
        onPermission={setState}
      />
      <Button onClick={reset}>Start over</Button>
    </div>
  )
}

// The key drops the answer of the last try when the state changes.
function NotificationPromptPreview(props: { values: NotificationPromptValues }): ReactElement {
  const {
    values
  } = props

  return <Prompt key={values.state} values={values} />
}

const isNotTheAsk = (values: NotificationPromptValues): boolean => values.state !== 'default'

export const playground = definePlayground<NotificationPromptValues>({
  controls: [
    {
      name: 'state',
      options: ['default', 'granted', 'denied', 'unsupported', 'needs-install'],
      type: 'select'
    },
    { name: 'platform', options: ['android', 'ios', 'desktop'], type: 'segmented' },
    { isContent: true, isDisabled: isNotTheAsk, name: 'title', type: 'text' },
    { isContent: true, isDisabled: isNotTheAsk, name: 'description', type: 'text' }
  ],
  initial: { description: '', platform: 'android', state: 'default', title: '' },
  preview: NotificationPromptPreview,
  code: getCode
})
