import { Knob } from '@thoth-dev/grid-ds'

function formatPan(value: number): string {
  if (value === 0) {
    return 'C'
  }

  return value < 0 ? `L${-value}` : `R${value}`
}

export default function GainAndPan() {
  return (
    <div style={{ display: 'flex', gap: 32 }}>
      <Knob
        defaultValue={6}
        format={(db) => `${db} dB`}
        label="Gain"
        max={24}
        min={-12}
      />
      <Knob
        bipolar
        defaultValue={-30}
        format={formatPan}
        label="Pan"
        max={100}
        min={-100}
      />
    </div>
  )
}
