import { Input } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const COUNTRIES = [
  { label: 'Brazil', value: 'br' },
  { label: 'Canada', value: 'ca' },
  { label: "Côte d'Ivoire", value: 'ci' },
  { label: 'Japan', value: 'jp' },
  { label: 'Portugal', value: 'pt' },
  { label: 'United Kingdom', value: 'gb' },
  { label: 'United States', value: 'us' }
]

export default function ControlledValue() {
  const [country, setCountry] = useState<string | null>('br')

  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Combobox label="Country" options={COUNTRIES} value={country} onValueChange={setCountry} />
      <span>Chosen: {country ?? 'none'}</span>
    </div>
  )
}
