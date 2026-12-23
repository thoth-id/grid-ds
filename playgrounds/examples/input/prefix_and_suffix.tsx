import { Input } from '@thoth-dev/grid-ds'

export default function PrefixAndSuffix() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input defaultValue="29.00" label="Price" prefix="R$" suffix="per month" />
      <Input label="Website" placeholder="acme.com" prefix="https://" />
    </div>
  )
}
