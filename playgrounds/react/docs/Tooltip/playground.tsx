import { IconButton, Tooltip } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { TooltipProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type TooltipValues = Required<Pick<TooltipProps, 'side'>> & {
  content: string
  delay: '0' | '1000' | '400'
}

const INITIAL: TooltipValues = {
  content: 'Copy link',
  delay: '400',
  side: 'top'
}

function getCode(values: TooltipValues): string {
  const props = [
    formatAttribute('content', values.content),
    values.delay !== '400' && `delay={${values.delay}}`,
    values.side !== 'top' && `side="${values.side}"`
  ].filter((prop) => typeof prop === 'string')

  return `import { IconButton, Tooltip } from '@thoth-dev/grid-ds'

${formatTag('Tooltip', props)}
  <IconButton aria-label="Copy link" icon="content_copy" />
</Tooltip>`
}

function TooltipPreview(props: { values: TooltipValues }): ReactElement {
  const {
    values
  } = props

  return (
    <Tooltip
      content={values.content}
      delay={Number(values.delay)}
      side={values.side}
    >
      <IconButton
        aria-label={'Copy link'}
        icon={'content_copy'}
      />
    </Tooltip>
  )
}

export const playground = definePlayground<TooltipValues>({
  controls: [
    { name: 'side', options: ['top', 'bottom', 'right'], type: 'segmented' },
    { name: 'delay', options: ['0', '400', '1000'], type: 'segmented' },
    { isContent: true, name: 'content', type: 'text' }
  ],
  initial: INITIAL,
  preview: TooltipPreview,
  code: getCode
})
