import { Button, Command } from '@thoth-dev/grid-ds'

const GROUPS = [
  {
    items: [
      { icon: 'plus', label: 'New order' },
      { icon: 'download', label: 'Export orders' }
    ],
    label: 'Actions'
  }
]

export default function WithAHotkey() {
  return (
    <Command groups={GROUPS} hotkey="mod+shift+p">
      <Command.Trigger>
        <Button>Actions (Cmd+Shift+P)</Button>
      </Command.Trigger>
    </Command>
  )
}
