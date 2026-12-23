import { TilePicker } from '@thoth-dev/grid-ds'
import type { IconName } from '@thoth-dev/grid-ds'

const ICONS: IconName[] = [
  'home',
  'folder',
  'mic',
  'headphones',
  'favorite',
  'lock'
]

export default function IconPicker() {
  return (
    <div style={{ width: 312 }}>
      <TilePicker
        columns={6}
        defaultValue="home"
        items={ICONS.map((icon) => ({ value: icon, label: icon, icon }))}
        label="Project icon"
        size="sm"
      />
    </div>
  )
}
