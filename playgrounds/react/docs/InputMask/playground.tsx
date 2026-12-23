import { GridProvider, Input, defineMasks } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputMaskProps, InputSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type MaskChoice =
  | 'cep'
  | 'cnpj'
  | 'cpf'
  | 'date'
  | 'phone'
  | 'plate'

type InputMaskValues = Required<Pick<InputMaskProps, 'disabled' | 'locked' | 'required'>> & {
  label: string
  mask: MaskChoice
  size: InputSize
}

const PATTERNS: Record<MaskChoice, string> = {
  cep: 'cep',
  cnpj: 'cnpj',
  cpf: 'cpf',
  date: '00/00/0000',
  phone: 'phone',
  plate: 'plate'
}

const SAMPLES: Record<MaskChoice, string> = {
  cep: '01310100',
  cnpj: '11222333000181',
  cpf: '52998224725',
  date: '18122026',
  phone: '11912345678',
  plate: 'BRA2E19'
}

const MASKS = defineMasks({
  plate: {
    mask: 'AAA-0A00',
    uppercase: true
  }
})

const INITIAL: InputMaskValues = {
  disabled: false,
  label: 'Document',
  locked: false,
  mask: 'cpf',
  required: false,
  size: 'md'
}

function getCode(values: InputMaskValues): string {
  const isPlate = values.mask === 'plate'
  const props = [
    values.label === '' && 'aria-label="Document"',
    `defaultValue="${SAMPLES[values.mask]}"`,
    values.disabled && 'disabled',
    values.label !== '' && formatAttribute('label', values.label),
    values.locked && 'locked',
    `mask="${PATTERNS[values.mask]}"`,
    values.required && 'required',
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop) => typeof prop === 'string')
  let field = formatTag('Input.Mask', props, true)

  if (!isPlate) {
    return ["import { Input } from '@thoth-dev/grid-ds'", '', field].join('\n')
  }

  // Two columns go to the indent inside GridProvider.
  if (!field.includes('\n') && field.length > 78) {
    field = ['<Input.Mask', ...props.map((prop) => `  ${prop}`), '/>'].join('\n')
  }

  return [
    "import { GridProvider, Input, defineMasks } from '@thoth-dev/grid-ds'",
    '',
    'const masks = defineMasks({',
    "  plate: { mask: 'AAA-0A00', uppercase: true }",
    '})',
    '',
    '<GridProvider masks={masks}>',
    field.replace(/^/gm, '  '),
    '</GridProvider>'
  ].join('\n')
}

function InputMaskPreview(props: { values: InputMaskValues }): ReactElement {
  const {
    mask,
    ...rest
  } = props.values

  return (
    <GridProvider masks={MASKS}>
      <div style={{ width: 280 }}>
        <Input.Mask
          {...rest}
          key={mask}
          aria-label={rest.label === '' ? 'Document' : undefined}
          defaultValue={SAMPLES[mask]}
          mask={PATTERNS[mask]}
        />
      </div>
    </GridProvider>
  )
}

export const playground = definePlayground<InputMaskValues>({
  controls: [
    { name: 'mask', options: ['cpf', 'cnpj', 'cep', 'phone', 'plate', 'date'], type: 'select' },
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'required', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputMaskPreview,
  code: getCode
})
