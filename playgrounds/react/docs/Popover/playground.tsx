import { Button, Popover } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatTextElement } from '../../src/snippet'
import type { PopoverProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type PopoverValues = Required<Pick<PopoverProps, 'align' | 'openOn'>> & {
  content: string
  trigger: string
  width: '320' | '400' | 'unset'
}

const INITIAL: PopoverValues = {
  align: 'start',
  content: 'Uploaded by Ana Souza on 3 March.',
  openOn: 'click',
  trigger: 'File details',
  width: 'unset'
}

function getCode(values: PopoverValues): string {
  const props = [
    values.align === 'end' && 'align="end"',
    values.openOn === 'click' && 'label="File details"',
    values.openOn === 'hover' && 'openOn="hover"',
    values.width !== 'unset' && `width={${values.width}}`
  ].filter((prop) => typeof prop === 'string')

  return `import { Button, Popover } from '@thoth-dev/grid-ds'

${formatTag('Popover', props)}
  <Popover.Trigger>
${formatTextElement('Button', [], values.trigger, '    ')}
  </Popover.Trigger>
${formatTextElement('Popover.Content', [], values.content, '  ')}
</Popover>`
}

function PopoverPreview(props: { values: PopoverValues }): ReactElement {
  const {
    values
  } = props

  return (
    <Popover
      align={values.align}
      label={'File details'}
      openOn={values.openOn}
      width={values.width === 'unset' ? undefined : Number(values.width)}
    >
      <Popover.Trigger>
        <Button>
          {values.trigger}
        </Button>
      </Popover.Trigger>
      <Popover.Content>
        {values.content}
      </Popover.Content>
    </Popover>
  )
}

export const playground = definePlayground<PopoverValues>({
  controls: [
    { name: 'align', options: ['start', 'end'], type: 'segmented' },
    { name: 'openOn', options: ['click', 'hover'], type: 'segmented' },
    { name: 'width', options: ['unset', '320', '400'], type: 'segmented' },
    { isContent: true, name: 'trigger', type: 'text' },
    { isContent: true, name: 'content', type: 'text' }
  ],
  initial: INITIAL,
  preview: PopoverPreview,
  code: getCode
})
