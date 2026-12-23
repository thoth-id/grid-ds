import { Input } from '@thoth-dev/grid-ds'

export default function MoneyInAnotherLocale() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Number
        defaultValue={1234.5}
        label="Price"
        locale="pt-BR"
        min={0}
        precision={2}
        prefix="R$"
        step={0.5}
      />
    </div>
  )
}
