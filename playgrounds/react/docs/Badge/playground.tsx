import { Badge } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTextElement } from '../../src/snippet'
import type { BadgeProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type BadgeValues = Required<Pick<BadgeProps, 'dot' | 'tone'>> & {
  children: string
}

function getCode(values: BadgeValues): string {
  const props = [
    values.dot && 'dot',
    values.tone !== 'neutral' && `tone="${values.tone}"`
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Badge } from '@thoth-dev/grid-ds'",
    '',
    formatTextElement('Badge', props, values.children)
  ].join('\n')
}

function BadgePreview(props: { values: BadgeValues }): ReactElement {
  const {
    children,
    ...rest
  } = props.values

  return (
    <Badge {...rest}>
      {children}
    </Badge>
  )
}

export const playground = definePlayground<BadgeValues>({
  controls: [
    { name: 'tone', options: ['neutral', 'info', 'success', 'warning', 'danger'], type: 'select' },
    { name: 'dot', type: 'switch' },
    { isContent: true, name: 'children', type: 'text' }
  ],
  initial: {
    children: 'Paid',
    dot: true,
    tone: 'success'
  },
  preview: BadgePreview,
  code: getCode
})
