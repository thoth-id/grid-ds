import { Meter } from '@thoth-dev/grid-ds'

const SOURCES = [
  { level: -9, name: 'Mic' },
  { level: -21, name: 'System' },
  { level: -36, name: 'Music' }
]

export default function HorizontalWithAReadout() {
  return (
    <div
      style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'auto auto auto',
        alignItems: 'center'
      }}
    >
      {SOURCES.map((source) => [
        <span key={`${source.name}-name`}>{source.name}</span>,
        <Meter
          key={source.name}
          label={`${source.name} level`}
          orientation="horizontal"
          value={source.level}
        />,
        <span
          key={`${source.name}-value`}
          style={{ fontFamily: 'var(--gds-font-mono)' }}
        >
          {source.level} dB
        </span>
      ])}
    </div>
  )
}
