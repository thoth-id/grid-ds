import { Anchor, Button } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatTextElement } from '../../src/snippet'
import type { AnchorProps } from '@thoth-dev/grid-ds'
import type { CSSProperties, ReactElement } from 'react'

type AnchorValues = Required<Pick<AnchorProps, 'align' | 'mode' | 'side'>> & {
  content: string
  offset: 'unset' | '0' | '12'
  trigger: string
}

const INITIAL: AnchorValues = {
  align: 'start',
  content: 'Free for orders over R$ 200,00.',
  mode: 'click',
  offset: 'unset',
  side: 'bottom',
  trigger: 'Delivery fee'
}

const PANEL: CSSProperties = {
  width: 200,
  padding: 12,
  border: '1px solid var(--gds-line-strong)',
  background: 'var(--gds-bg)'
}

function getCode(values: AnchorValues): string {
  const props = [
    values.align !== 'start' && `align="${values.align}"`,
    values.mode !== 'click' && `mode="${values.mode}"`,
    values.offset !== 'unset' && `offset={${values.offset}}`,
    values.side !== 'bottom' && `side="${values.side}"`
  ].filter((prop) => typeof prop === 'string')
  const contentProps = [
    'label="Delivery"',
    values.mode === 'click' && 'role="dialog"',
    'style={panel}'
  ].filter((prop) => typeof prop === 'string')

  return `import { Anchor, Button } from '@thoth-dev/grid-ds'

const panel = {
  width: 200,
  padding: 12,
  border: '1px solid var(--gds-line-strong)',
  background: 'var(--gds-bg)'
}

${formatTag('Anchor', props)}
  <Anchor.Trigger>
${formatTextElement('Button', [], values.trigger, '    ')}
  </Anchor.Trigger>
${formatTextElement('Anchor.Content', contentProps, values.content, '  ')}
</Anchor>`
}

function AnchorPreview(props: { values: AnchorValues }): ReactElement {
  const {
    values
  } = props

  return (
    <Anchor
      key={values.mode}
      align={values.align}
      mode={values.mode}
      offset={values.offset === 'unset' ? undefined : Number(values.offset)}
      side={values.side}
    >
      <Anchor.Trigger>
        <Button>
          {values.trigger}
        </Button>
      </Anchor.Trigger>
      <Anchor.Content
        label={'Delivery'}
        role={values.mode === 'click' ? 'dialog' : undefined}
        style={PANEL}
      >
        {values.content}
      </Anchor.Content>
    </Anchor>
  )
}

export const playground = definePlayground<AnchorValues>({
  controls: [
    { name: 'mode', options: ['click', 'hover'], type: 'segmented' },
    { name: 'side', options: ['top', 'bottom', 'left', 'right'], type: 'segmented' },
    { name: 'align', options: ['start', 'center', 'end'], type: 'segmented' },
    { name: 'offset', options: ['unset', '0', '12'], type: 'segmented' },
    { isContent: true, name: 'trigger', type: 'text' },
    { isContent: true, name: 'content', type: 'text' }
  ],
  initial: INITIAL,
  isSingleTheme: true,
  preview: AnchorPreview,
  code: getCode
})
