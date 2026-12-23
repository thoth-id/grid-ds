import { Input } from '@thoth-dev/grid-ds'

const CURRENCIES = [
  { label: 'Real (BRL)', value: 'brl' },
  { label: 'Dollar (USD)', value: 'usd' },
  { label: 'Euro (EUR)', value: 'eur' },
  { label: 'Pound (GBP)', value: 'gbp' }
]

export default function PrefixAndHint() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Select
        hint="Used on new invoices."
        label="Currency"
        options={CURRENCIES}
        placeholder="Choose a currency"
        prefix="Price in"
      />
    </div>
  )
}
