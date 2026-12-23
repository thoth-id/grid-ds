import { NotificationBell } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type NotificationBellValues = {
  count: '0' | '1' | '7' | '128'
  disabled: boolean
  label: string
}

function getCode(values: NotificationBellValues): string {
  const props = [
    values.count !== '0' && `count={${values.count}}`,
    values.disabled && 'disabled',
    values.label !== '' && formatAttribute('label', values.label)
  ].filter((prop) => typeof prop === 'string')

  return `import { NotificationBell } from '@thoth-dev/grid-ds'

${formatTag('NotificationBell', props, true)}`
}

function NotificationBellPreview(props: { values: NotificationBellValues }): ReactElement {
  const {
    count,
    disabled,
    label
  } = props.values

  return (
    <NotificationBell
      count={Number(count)}
      disabled={disabled}
      label={label || undefined}
    />
  )
}

export const playground = definePlayground<NotificationBellValues>({
  controls: [
    { name: 'count', options: ['0', '1', '7', '128'], type: 'segmented' },
    { name: 'disabled', type: 'switch' },
    { name: 'label', type: 'text' }
  ],
  initial: { count: '7', disabled: false, label: '' },
  preview: NotificationBellPreview,
  code: getCode
})
