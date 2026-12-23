import { Input } from '@thoth-dev/grid-ds'

const COUNTRIES = [
  { label: 'Brazil', value: 'br' },
  { label: 'Canada', value: 'ca' },
  { label: "Côte d'Ivoire", value: 'ci' },
  { label: 'Japan', value: 'jp' },
  { label: 'Portugal', value: 'pt' },
  { label: 'United Kingdom', value: 'gb' },
  { label: 'United States', value: 'us' }
]

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Combobox error="Pick a country." label="Country" options={COUNTRIES} />
      <Input.Combobox defaultValue="br" label="Tax country" locked options={COUNTRIES} />
      <Input.Combobox defaultValue="pt" disabled label="Old country" options={COUNTRIES} />
    </div>
  )
}
