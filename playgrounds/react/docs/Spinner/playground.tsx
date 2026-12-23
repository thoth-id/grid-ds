import { Spinner } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag, formatText } from '../../src/snippet'
import type { SpinnerSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type SpinnerValues = {
  label: string
  size: SpinnerSize
  visibleText: boolean
}

const DEFAULT_LABEL = 'Loading invoices'

function getCode(values: SpinnerValues): string {
  const label = values.visibleText
    ? 'label={null}'
    : values.label && formatAttribute('label', values.label)
  const props = [
    label,
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop): prop is string => Boolean(prop))
  const tag = formatTag('Spinner', props, true)
  const code = values.visibleText
    ? `<div>\n  ${tag}\n  <span role="status">${formatText(DEFAULT_LABEL)}</span>\n</div>`
    : tag

  return `import { Spinner } from '@thoth-dev/grid-ds'

${code}`
}

function SpinnerPreview(props: { values: SpinnerValues }): ReactElement {
  const {
    label,
    size,
    visibleText
  } = props.values

  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
      <Spinner label={visibleText ? null : label || undefined} size={size} />
      {visibleText && (
        <span role={'status'}>{DEFAULT_LABEL}</span>
      )}
    </div>
  )
}

export const playground = definePlayground<SpinnerValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'visibleText', type: 'switch' },
    { isContent: true, isDisabled: (values) => values.visibleText, name: 'label', type: 'text' }
  ],
  initial: {
    label: DEFAULT_LABEL,
    size: 'md',
    visibleText: false
  },
  preview: SpinnerPreview,
  code: getCode
})
