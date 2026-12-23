import { Prose } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatTextElement } from '../../src/snippet'
import type { ProseProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ProseValues = Required<Pick<ProseProps, 'size'>> & {
  heading: string
}

function getCode(values: ProseValues): string {
  const props = values.size === 'md' ? [] : [`size="${values.size}"`]

  return `import { Prose } from '@thoth-dev/grid-ds'

${formatTag('Prose', props)}
${formatTextElement('h2', [], values.heading, '  ')}
  <p>
    To undo the change, run <code>acme rollback</code> and check the logs.
  </p>
  <ul>
    <li>Takes about a minute</li>
    <li>Safe to repeat</li>
  </ul>
</Prose>`
}

function ProsePreview(props: { values: ProseValues }): ReactElement {
  const {
    heading,
    size
  } = props.values

  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <Prose size={size}>
        <h2>{heading}</h2>
        <p>
          To undo the change, run <code>acme rollback</code> and check the logs.
        </p>
        <ul>
          <li>Takes about a minute</li>
          <li>Safe to repeat</li>
        </ul>
      </Prose>
    </div>
  )
}

export const playground = definePlayground<ProseValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { isContent: true, name: 'heading', type: 'text' }
  ],
  initial: { heading: 'Rollback', size: 'md' },
  preview: ProsePreview,
  code: getCode
})
