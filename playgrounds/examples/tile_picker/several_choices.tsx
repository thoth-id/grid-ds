import { TilePicker } from '@thoth-dev/grid-ds'

export default function SeveralChoices() {
  return (
    <div style={{ width: '100%', maxWidth: 560 }}>
      <TilePicker
        aspect="3/1"
        columns={3}
        defaultValue={['microphone']}
        items={[
          { value: 'microphone', label: 'Microphone', icon: 'mic' },
          { value: 'camera', label: 'Camera', icon: 'videocam' },
          { value: 'screen', label: 'Screen', icon: 'screen_share' }
        ]}
        label="Sources to record"
        multiple
      />
    </div>
  )
}
