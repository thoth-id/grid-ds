import { ChannelStrip } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const CHANNELS = ['Host', 'Guest', 'Jingle']

export default function SoloMutesTheOthers() {
  const [muted, setMuted] = useState<string[]>([])
  const [soloed, setSoloed] = useState<string[]>(['Guest'])

  function toggle(list: string[], name: string, isOn: boolean): string[] {
    return isOn ? [...list, name] : list.filter((item) => item !== name)
  }

  return (
    <div style={{ display: 'flex', maxWidth: '100%', overflowX: 'auto' }}>
      {CHANNELS.map((name) => {
        const isSilenced = soloed.length > 0 && !soloed.includes(name)

        return (
          <ChannelStrip
            key={name}
            label={name}
            level={-18}
            muted={isSilenced || muted.includes(name)}
            solo={soloed.includes(name)}
            onMutedChange={(isOn) => {
              // Mute stays as it was while another solo silences the channel.
              if (!isSilenced) {
                setMuted(toggle(muted, name, isOn))
              }
            }}
            onSoloChange={(isOn) => setSoloed(toggle(soloed, name, isOn))}
          />
        )
      })}
    </div>
  )
}
