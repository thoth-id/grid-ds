import { ToggleGroup } from '@thoth-dev/grid-ds'

export default function IconItems() {
  return (
    <ToggleGroup
      defaultValue={['mic']}
      items={[
        { value: 'mic', icon: 'mic', 'aria-label': 'Microphone' },
        { value: 'camera', icon: 'videocam', 'aria-label': 'Camera' },
        { value: 'screen', icon: 'screen_share', 'aria-label': 'Screen' }
      ]}
      label="Sources"
      size="sm"
    />
  )
}
