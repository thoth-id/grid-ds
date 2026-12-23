import { ChannelStrip } from '@thoth-dev/grid-ds'

export default function AMixer() {
  return (
    <div style={{ display: 'flex', maxWidth: '100%', overflowX: 'auto' }}>
      <ChannelStrip defaultVolume={-4} label="Voice" level={-18} />
      <ChannelStrip
        defaultPan={-30}
        defaultVolume={-10}
        label="Guitar"
        level={[-14, -20]}
      />
      <ChannelStrip defaultPan={25} label="Keys" level={[-9, -12]} />
      <ChannelStrip
        defaultMuted
        defaultVolume={-16}
        label="Tambourine"
        level={[-26, -24]}
      />
    </div>
  )
}
