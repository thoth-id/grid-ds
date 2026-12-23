import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type CheckboxState =
  | 'checked'
  | 'mixed'
  | 'unchecked'

interface InputCheckboxValues {
  disabled: boolean
  label: string
  layout: 'cells' | 'list'
  locked: boolean
  options: boolean
  state: CheckboxState
}

const INITIAL: InputCheckboxValues = {
  disabled: false,
  label: 'Email me the invoices',
  layout: 'list',
  locked: false,
  options: false,
  state: 'checked'
}

const CHANNELS = [
  { description: 'One message for each invoice.', label: 'Email', value: 'email' },
  { description: 'Only when a payment fails.', label: 'SMS', value: 'sms' }
]

const STATE_VALUES: Record<CheckboxState, boolean | null> = {
  checked: true,
  mixed: null,
  unchecked: false
}

function getCode(values: InputCheckboxValues): string {
  const stateProp = {
    checked: 'defaultValue',
    mixed: 'defaultValue={null}',
    unchecked: ''
  }[values.state]
  const props = [
    !values.options && stateProp !== '' && stateProp,
    values.options && "defaultValue={['email']}",
    values.disabled && 'disabled',
    values.label !== '' && formatAttribute('label', values.label),
    values.options && values.layout === 'cells' && 'layout="cells"',
    values.locked && 'locked',
    values.options && 'options={CHANNELS}'
  ].filter((prop) => typeof prop === 'string')
  const channels = values.options
    ? [
      'const CHANNELS = [',
      CHANNELS.map((channel) => (
        `  { description: '${channel.description}', label: '${channel.label}', value: '${channel.value}' }`
      )).join(',\n'),
      ']',
      ''
    ]
    : []

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    ...channels,
    formatTag('Input.Checkbox', props, true)
  ].join('\n')
}

function InputCheckboxPreview(props: { values: InputCheckboxValues }): ReactElement {
  const {
    disabled,
    label,
    layout,
    locked,
    options,
    state
  } = props.values
  const shared = {
    disabled,
    label,
    locked
  }

  return (
    <div style={{ display: 'grid', justifyItems: options ? 'stretch' : 'center', width: 320 }}>
      {options ? (
        <Input.Checkbox
          {...shared}
          defaultValue={['email']}
          layout={layout}
          options={CHANNELS}
        />
      ) : (
        <Input.Checkbox
          {...shared}
          key={state}
          defaultValue={STATE_VALUES[state]}
        />
      )}
    </div>
  )
}

export const playground = definePlayground<InputCheckboxValues>({
  controls: [
    {
      name: 'state',
      options: ['unchecked', 'checked', 'mixed'],
      type: 'select',
      isDisabled: (values) => values.options
    },
    { name: 'options', type: 'switch' },
    { name: 'layout', options: ['list', 'cells'], type: 'segmented', isDisabled: (values) => !values.options },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputCheckboxPreview,
  code: getCode
})
