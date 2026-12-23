import { Button, InstallPrompt } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InstallPromptProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InstallPromptValues = Required<Pick<InstallPromptProps, 'layout' | 'name'>> & {
  platform: 'android' | 'ios'
}

// demo and platform are left out: they are only for previews and tests.
function getCode(values: InstallPromptValues): string {
  const props = [
    values.layout === 'sheet' && 'layout="sheet"',
    values.name !== '' && formatAttribute('name', values.name)
  ].filter((prop) => typeof prop === 'string')

  return `import { InstallPrompt } from '@thoth-dev/grid-ds'

${formatTag('InstallPrompt', props, true)}`
}

function InstallPromptPreview(props: { values: InstallPromptValues }): ReactElement {
  const {
    layout,
    name,
    platform
  } = props.values
  const [isClosed, setClosed] = useState(false)

  if (isClosed) {
    return <Button onClick={() => setClosed(false)}>Show it again</Button>
  }

  return (
    <div style={{ maxWidth: 390, width: '100%' }}>
      <InstallPrompt
        demo
        layout={layout}
        name={name || undefined}
        platform={platform}
        onClose={() => setClosed(true)}
      />
    </div>
  )
}

export const playground = definePlayground<InstallPromptValues>({
  controls: [
    { name: 'platform', options: ['android', 'ios'], type: 'segmented' },
    { name: 'layout', options: ['card', 'sheet'], type: 'segmented' },
    { isContent: true, name: 'name', type: 'text' }
  ],
  initial: { layout: 'card', name: 'My Store', platform: 'android' },
  isFramed: true,
  preview: InstallPromptPreview,
  code: getCode
})
