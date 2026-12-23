import { ToggleGroup } from '@thoth-dev/grid-ds'

export default function SeveralOn() {
  return (
    <ToggleGroup
      defaultValue={['paid', 'due']}
      items={[
        { value: 'paid', label: 'Paid' },
        { value: 'due', label: 'Due' },
        { value: 'overdue', label: 'Overdue' },
        { value: 'draft', label: 'Draft', disabled: true }
      ]}
      label="Status filter"
    />
  )
}
