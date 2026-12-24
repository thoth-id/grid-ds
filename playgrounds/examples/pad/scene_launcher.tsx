import { Group, Pad } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const SCENES = ['Intro', 'Interview', 'Screen share']

export default function SceneLauncher() {
  const [selected, setSelected] = useState('Intro')
  const [last, setLast] = useState('none')

  return (
    <div style={{ display: 'grid', gap: 8, width: '100%', maxWidth: 680 }}>
      <Group label="Scenes" layout="grid" minWidth={160}>
        {SCENES.map((scene) => (
          <Pad
            key={scene}
            icon="videocam"
            label={scene}
            selected={selected === scene}
            onSelect={() => setSelected(scene)}
            onTrigger={() => setLast(scene)}
          />
        ))}
        <Pad disabled icon="videocam" label="Outro" />
      </Group>
      <span>Selected: {selected}. Last started: {last}.</span>
    </div>
  )
}
