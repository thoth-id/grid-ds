import { Button, Command } from '@thoth-dev/grid-ds'

const GROUPS = [
  {
    items: [
      { icon: 'home', label: 'Dashboard' },
      { icon: 'inbox', label: 'Orders' },
      { icon: 'person', label: 'Customers' }
    ],
    label: 'Pages'
  }
]

export default function OpenedByAButton() {
  return (
    <Command groups={GROUPS} placeholder="Go to a page">
      <Command.Trigger>
        <Button icon="search">Go to</Button>
      </Command.Trigger>
    </Command>
  )
}
