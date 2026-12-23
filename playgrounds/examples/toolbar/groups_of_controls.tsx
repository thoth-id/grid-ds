import {
  IconButton,
  Separator,
  Toggle,
  ToggleGroup,
  Toolbar
} from '@thoth-dev/grid-ds'

export default function GroupsOfControls() {
  return (
    <Toolbar label="Recording">
      <Toggle aria-label="Arm microphone" defaultPressed icon="mic" />
      <Toggle aria-label="Monitor input" icon="headphones" />
      <Separator />
      <ToggleGroup
        defaultValue="low-cut"
        items={[
          { value: 'low-cut', label: 'Low cut' },
          { value: 'de-ess', label: 'De-ess' }
        ]}
        label="Audio filter"
        type="single"
      />
      <Separator />
      <IconButton aria-label="Volume" icon="volume_up" />
      <IconButton aria-label="Settings" icon="tune" />
      <IconButton aria-label="Save take" disabled icon="save" />
    </Toolbar>
  )
}
