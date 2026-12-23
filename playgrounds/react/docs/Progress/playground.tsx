import { Progress } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ProgressTone } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ProgressValues = {
  number: boolean
  tone: ProgressTone | 'unset'
  value: '0' | '100' | '25' | '64' | 'unset'
}

const LABEL = 'Uploading photos'

function getCode(values: ProgressValues): string {
  const props = [
    `label="${LABEL}"`,
    values.tone !== 'unset' && `tone="${values.tone}"`,
    values.value !== 'unset' && `value={${values.value}}`
  ].filter((prop) => typeof prop === 'string')
  const tag = formatTag('Progress', props, true)
  const code = values.number && values.value !== 'unset'
    ? `<div>\n  <span>${LABEL}, ${values.value}%</span>\n  ${tag.replaceAll('\n', '\n  ')}\n</div>`
    : tag

  return `import { Progress } from '@thoth-dev/grid-ds'

${code}`
}

function ProgressPreview(props: { values: ProgressValues }): ReactElement {
  const {
    number,
    tone,
    value
  } = props.values

  return (
    <div style={{ display: 'grid', gap: 8, maxWidth: 360, width: '100%' }}>
      {number && value !== 'unset' && (
        <span>{LABEL}, {value}%</span>
      )}
      <Progress
        label={LABEL}
        tone={tone === 'unset' ? undefined : tone}
        value={value === 'unset' ? undefined : Number(value)}
      />
    </div>
  )
}

export const playground = definePlayground<ProgressValues>({
  controls: [
    { name: 'value', options: ['unset', '0', '25', '64', '100'], type: 'select' },
    { name: 'tone', options: ['unset', 'success', 'warning', 'danger'], type: 'select' },
    { isDisabled: (values) => values.value === 'unset', name: 'number', type: 'switch' }
  ],
  initial: {
    number: true,
    tone: 'unset',
    value: '64'
  },
  preview: ProgressPreview,
  code: getCode
})
