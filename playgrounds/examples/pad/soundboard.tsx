import { Group, Pad } from '@thoth-dev/grid-ds'
import type { IconName } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { KeyboardEvent } from 'react'

const SOUNDS: { key: string, label: string, meta: string, icon: IconName }[] = [
  { key: 'Q', label: 'Applause', meta: '0:06', icon: 'volume_up' },
  { key: 'W', label: 'Drum roll', meta: '0:04', icon: 'music_note' },
  { key: 'E', label: 'Rimshot', meta: '0:02', icon: 'graphic_eq' }
]

export default function Soundboard() {
  const [playing, setPlaying] = useState('')

  function play(label: string) {
    setPlaying((current) => current === label ? '' : label)
  }

  // Grid draws the key caps and leaves the keys to the app.
  function onKeyDown(event: KeyboardEvent) {
    const sound = SOUNDS.find((item) => item.key === event.key.toUpperCase())

    if (sound && !event.ctrlKey && !event.metaKey && !event.altKey) {
      play(sound.label)
    }
  }

  return (
    <div style={{ width: '100%', maxWidth: 560 }} onKeyDown={onKeyDown}>
      <Group label="Soundboard" layout="grid" minWidth={160}>
        {SOUNDS.map((sound) => (
          <Pad
            key={sound.key}
            active={playing === sound.label}
            icon={sound.icon}
            label={sound.label}
            meta={sound.meta}
            progress={40}
            shortcut={sound.key}
            onTrigger={() => play(sound.label)}
          />
        ))}
      </Group>
    </div>
  )
}
