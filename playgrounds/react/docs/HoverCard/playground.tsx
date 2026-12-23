import { Button, HoverCard } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatTextElement } from '../../src/snippet'
import type { HoverCardProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type HoverCardValues = Required<Pick<HoverCardProps, 'align'>> & {
  closeDelay: 'unset' | '0' | '1000'
  content: string
  openDelay: 'unset' | '100' | '1500'
  trigger: string
  width: 'unset' | '240' | '360'
}

const INITIAL: HoverCardValues = {
  align: 'start',
  closeDelay: 'unset',
  content: 'Finance, Estrela Bakery. Joined March 2024.',
  openDelay: 'unset',
  trigger: '@marina.souza',
  width: 'unset'
}

function getCode(values: HoverCardValues): string {
  const props = [
    values.align === 'end' && 'align="end"',
    values.closeDelay !== 'unset' && `closeDelay={${values.closeDelay}}`,
    values.openDelay !== 'unset' && `openDelay={${values.openDelay}}`,
    values.width !== 'unset' && `width={${values.width}}`
  ].filter((prop) => typeof prop === 'string')

  return `import { Button, HoverCard } from '@thoth-dev/grid-ds'

${formatTag('HoverCard', props)}
  <HoverCard.Trigger>
${formatTextElement('Button', ['variant="ghost"'], values.trigger, '    ')}
  </HoverCard.Trigger>
${formatTextElement('HoverCard.Content', [], values.content, '  ')}
</HoverCard>`
}

function getNumber(value: string): number | undefined {
  return value === 'unset' ? undefined : Number(value)
}

function HoverCardPreview(props: { values: HoverCardValues }): ReactElement {
  const {
    values
  } = props

  return (
    <HoverCard
      align={values.align}
      closeDelay={getNumber(values.closeDelay)}
      openDelay={getNumber(values.openDelay)}
      width={getNumber(values.width)}
    >
      <HoverCard.Trigger>
        <Button variant={'ghost'}>
          {values.trigger}
        </Button>
      </HoverCard.Trigger>
      <HoverCard.Content>
        {values.content}
      </HoverCard.Content>
    </HoverCard>
  )
}

export const playground = definePlayground<HoverCardValues>({
  controls: [
    { name: 'align', options: ['start', 'end'], type: 'segmented' },
    { name: 'width', options: ['unset', '240', '360'], type: 'segmented' },
    { name: 'openDelay', options: ['unset', '100', '1500'], type: 'segmented' },
    { name: 'closeDelay', options: ['unset', '0', '1000'], type: 'segmented' },
    { isContent: true, name: 'trigger', type: 'text' },
    { isContent: true, name: 'content', type: 'text' }
  ],
  initial: INITIAL,
  preview: HoverCardPreview,
  code: getCode
})
