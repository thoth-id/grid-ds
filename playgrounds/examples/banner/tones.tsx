import { Banner, SegmentedControl } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { BannerTone } from '@thoth-dev/grid-ds'

const TONES: { label: string, value: BannerTone }[] = [
  { label: 'Neutral', value: 'neutral' },
  { label: 'Info', value: 'info' },
  { label: 'Warning', value: 'warning' },
  { label: 'Danger', value: 'danger' }
]

export default function Tones() {
  const [value, setValue] = useState('neutral')
  const tone = TONES.find((item) => item.value === value)?.value

  return (
    <div style={{ display: 'grid', gap: 12, width: '100%' }}>
      <div style={{ justifySelf: 'center' }}>
        <SegmentedControl
          items={TONES}
          label="Tone"
          value={value}
          onValueChange={setValue}
        />
      </div>
      <Banner tone={tone}>
        <Banner.Content>The system will be down on Sunday.</Banner.Content>
      </Banner>
    </div>
  )
}
