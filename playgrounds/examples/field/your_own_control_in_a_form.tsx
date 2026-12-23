import { ToggleGroup, createForm } from '@thoth-dev/grid-ds'

const ticket = createForm({ priority: 'string' })

const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
]

function Priority() {
  const field = ticket.useField('priority', {
    label: 'Priority',
    pick: true,
    rules: { required: 'Pick a priority.' }
  })

  return (
    <div className="gds-field">
      <span className="gds-label">Priority</span>
      {/* A failed submit looks for this id and focuses the first button inside. */}
      <div id={field.id}>
        <ToggleGroup
          type="single"
          label="Priority"
          items={PRIORITIES}
          value={field.value || null}
          onValueChange={(value) => field.setValue(value ?? '')}
        />
      </div>
      {field.error && <span className="gds-error">{field.error}</span>}
    </div>
  )
}

export default function YourOwnControlInAForm() {
  return (
    <ticket.Form onSubmit={() => {}}>
      <Priority />
      <div>
        <ticket.Submit>Open ticket</ticket.Submit>
      </div>
    </ticket.Form>
  )
}
