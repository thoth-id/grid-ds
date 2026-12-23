import { QrCode } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type QrCodeValues = {
  label: string
  size: '160' | '192' | '240'
  value: string
}

function getCode(values: QrCodeValues): string {
  const props = [
    values.label !== '' && formatAttribute('label', values.label),
    values.size !== '192' && `size={${values.size}}`,
    formatAttribute('value', values.value)
  ].filter((prop) => typeof prop === 'string')

  return `import { QrCode } from '@thoth-dev/grid-ds'

${formatTag('QrCode', props, true)}`
}

function QrCodePreview(props: { values: QrCodeValues }): ReactElement {
  const {
    label,
    size,
    value
  } = props.values

  return <QrCode label={label || undefined} size={Number(size)} value={value} />
}

export const playground = definePlayground<QrCodeValues>({
  controls: [
    { name: 'size', options: ['160', '192', '240'], type: 'segmented' },
    { isContent: true, name: 'value', type: 'text' },
    { name: 'label', type: 'text' }
  ],
  initial: { label: '', size: '192', value: 'https://example.com' },
  preview: QrCodePreview,
  code: getCode
})
