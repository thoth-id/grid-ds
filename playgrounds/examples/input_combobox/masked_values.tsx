import { Input } from '@thoth-dev/grid-ds'

const ACCOUNTS = [
  { label: 'Itaú checking', value: 'itau' },
  { label: 'Nubank savings', value: 'nubank' },
  { label: 'Santander business', value: 'santander' }
]

function mask(label: string) {
  return `${label.split(' ')[0]} ••••`
}

export default function MaskedValues() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Combobox
        defaultValue="itau"
        label="Private account"
        options={ACCOUNTS}
        renderOption={(option) => mask(option.label)}
        renderValue={(option) => mask(option.label)}
      />
    </div>
  )
}
