import { Button, KeyboardShortcuts } from '@thoth-dev/grid-ds'

export default function AlternativeKeys() {
  return (
    <KeyboardShortcuts
      groups={[
        {
          label: 'List',
          items: [
            { label: 'Next row', keys: ['J', '↓'] },
            { label: 'Previous row', keys: ['K', '↑'] },
            { label: 'Open row', keys: ['O', '↵'] }
          ]
        }
      ]}
      hotkey={false}
      title="List shortcuts"
      width={420}
    >
      <KeyboardShortcuts.Trigger>
        <Button>List shortcuts</Button>
      </KeyboardShortcuts.Trigger>
    </KeyboardShortcuts>
  )
}
