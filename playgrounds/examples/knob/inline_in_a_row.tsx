import { Knob } from '@thoth-dev/grid-ds'

const CHANNELS = [
  { level: 70, name: 'Voice' },
  { level: 45, name: 'Music' }
]

export default function InlineInARow() {
  return (
    <div
      style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'auto auto',
        alignItems: 'center'
      }}
    >
      {CHANNELS.map((channel) => [
        <span key={`${channel.name}-name`}>{channel.name}</span>,
        <Knob
          key={channel.name}
          aria-label={`${channel.name} level`}
          defaultValue={channel.level}
          format={(value) => `${value}%`}
          layout="inline"
          size="sm"
        />
      ])}
    </div>
  )
}
