import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag, formatText } from '../../src/snippet'
import type { InputComboboxProps, InputOption, InputSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputComboboxValues = Required<Pick<InputComboboxProps, 'disabled' | 'locked'>> & {
  empty: string
  error: string
  label: string
  placeholder: string
  size: InputSize
}

const INITIAL: InputComboboxValues = {
  disabled: false,
  empty: '',
  error: '',
  label: 'Country',
  locked: false,
  placeholder: 'Search countries',
  size: 'md'
}

const COUNTRIES: InputOption[] = [
  { label: 'Brazil', value: 'br' },
  { label: 'Canada', value: 'ca' },
  { label: 'Japan', value: 'jp' },
  { label: 'Portugal', value: 'pt' },
  { label: 'United States', value: 'us' }
]

function getCode(values: InputComboboxValues): string {
  const props = [
    values.disabled && 'disabled',
    values.error !== '' && formatAttribute('error', values.error),
    values.label !== '' && formatAttribute('label', values.label),
    values.locked && 'locked',
    'options={COUNTRIES}',
    values.placeholder !== '' && formatAttribute('placeholder', values.placeholder),
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop) => typeof prop === 'string')
  const element = values.empty
    ? [
      formatTag('Input.Combobox', props),
      `  <Input.Combobox.Empty>${formatText(values.empty)}</Input.Combobox.Empty>`,
      '</Input.Combobox>'
    ].join('\n')
    : formatTag('Input.Combobox', props, true)

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    'const COUNTRIES = [',
    COUNTRIES.map((country) => `  { label: '${country.label}', value: '${country.value}' }`).join(',\n'),
    ']',
    '',
    element
  ].join('\n')
}

function InputComboboxPreview(props: { values: InputComboboxValues }): ReactElement {
  const {
    empty,
    ...rest
  } = props.values

  return (
    <div style={{ width: 280 }}>
      <Input.Combobox
        {...rest}
        options={COUNTRIES}
      >
        {empty !== '' && (
          <Input.Combobox.Empty>
            {empty}
          </Input.Combobox.Empty>
        )}
      </Input.Combobox>
    </div>
  )
}

export const playground = definePlayground<InputComboboxValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'placeholder', type: 'text' },
    { isContent: true, name: 'empty', type: 'text' },
    { isContent: true, name: 'error', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputComboboxPreview,
  code: getCode
})
