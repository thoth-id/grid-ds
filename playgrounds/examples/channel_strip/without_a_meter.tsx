import { ChannelStrip } from '@thoth-dev/grid-ds'

export default function WithoutAMeter() {
  return (
    <div style={{ display: 'flex' }}>
      <ChannelStrip label="Click" length={120} />
      <ChannelStrip disabled label="Talkback" length={120} />
    </div>
  )
}
