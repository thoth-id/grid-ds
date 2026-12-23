import { definePlayground } from '../../src/Playground'
import { formatTextElement } from '../../src/snippet'
import type { ReactElement } from 'react'

type TypographyValues = {
  className: 'gds-display' | 'gds-h1' | 'gds-h2' | 'gds-h3' | 'gds-text'
  muted: boolean
  text: string
}

const TAGS = {
  'gds-display': 'h1',
  'gds-h1': 'h1',
  'gds-h2': 'h2',
  'gds-h3': 'h3',
  'gds-text': 'p'
} as const

function getClassName(values: TypographyValues): string {
  return values.muted ? `${values.className} gds-muted` : values.className
}

function getCode(values: TypographyValues): string {
  const props = [`className="${getClassName(values)}"`]

  return formatTextElement(TAGS[values.className], props, values.text)
}

function TypographyPreview(props: { values: TypographyValues }): ReactElement {
  const {
    values
  } = props
  const Tag = TAGS[values.className]

  return (
    <Tag className={getClassName(values)}>
      {values.text}
    </Tag>
  )
}

export const playground = definePlayground<TypographyValues>({
  controls: [
    {
      name: 'className',
      options: ['gds-display', 'gds-h1', 'gds-h2', 'gds-h3', 'gds-text'],
      type: 'select'
    },
    { name: 'muted', type: 'switch' },
    { isContent: true, name: 'text', type: 'text' }
  ],
  initial: { className: 'gds-h1', muted: false, text: 'Projects' },
  preview: TypographyPreview,
  code: getCode
})
