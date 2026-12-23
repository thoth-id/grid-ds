import { Button, KeyboardShortcuts } from '@thoth-dev/grid-ds'

export default function GroupsOfShortcuts() {
  return (
    <KeyboardShortcuts
      groups={[
        {
          label: 'Navigation',
          items: [
            { label: 'Go to dashboard', keys: 'G D' },
            { label: 'Go to orders', keys: 'G O' }
          ]
        },
        {
          label: 'Orders',
          items: [
            { label: 'New order', keys: 'N' },
            { label: 'Save order', keys: '⌘S' }
          ]
        }
      ]}
    >
      <KeyboardShortcuts.Trigger>
        <Button icon="keyboard">Shortcuts</Button>
      </KeyboardShortcuts.Trigger>
    </KeyboardShortcuts>
  )
}
