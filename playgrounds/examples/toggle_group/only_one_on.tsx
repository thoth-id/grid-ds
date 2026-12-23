import { ToggleGroup } from '@thoth-dev/grid-ds'

export default function OnlyOneOn() {
  return (
    <ToggleGroup
      defaultValue="unread"
      items={[
        { value: 'mine', label: 'Mine' },
        { value: 'unread', label: 'Unread' },
        { value: 'flagged', label: 'Flagged' }
      ]}
      label="Show only"
      type="single"
    />
  )
}
