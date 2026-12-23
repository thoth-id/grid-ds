import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputNumberProps, InputSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputNumberValues = Required<Pick<InputNumberProps, 'disabled' | 'locked'>> & {
  label: string
  locale: 'en-US' | 'pt-BR'
  prefix: string
  size: InputSize
  step: '0.01' | '0.5' | '1' | '10'
  suffix: string
}

const INITIAL: InputNumberValues = {
  disabled: false,
  label: 'Price',
  locale: 'en-US',
  locked: false,
  prefix: '$',
  size: 'md',
  step: '1',
  suffix: ''
}

function getCode(values: InputNumberValues): string {
  const props = [
    'defaultValue={1234.5}',
    values.disabled && 'disabled',
    values.label !== '' && formatAttribute('label', values.label),
    values.locale !== 'en-US' && `locale="${values.locale}"`,
    values.locked && 'locked',
    values.prefix !== '' && formatAttribute('prefix', values.prefix),
    values.size !== 'md' && `size="${values.size}"`,
    values.step !== '1' && `step={${values.step}}`,
    values.suffix !== '' && formatAttribute('suffix', values.suffix)
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    formatTag('Input.Number', props, true)
  ].join('\n')
}

function InputNumberPreview(props: { values: InputNumberValues }): ReactElement {
  const {
    step,
    ...rest
  } = props.values

  return (
    <div style={{ width: 280 }}>
      <Input.Number
        {...rest}
        defaultValue={1234.5}
        step={Number(step)}
      />
    </div>
  )
}

export const playground = definePlayground<InputNumberValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'step', options: ['0.01', '0.5', '1', '10'], type: 'select' },
    { name: 'locale', options: ['en-US', 'pt-BR'], type: 'segmented' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'prefix', type: 'text' },
    { isContent: true, name: 'suffix', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputNumberPreview,
  code: getCode
})
