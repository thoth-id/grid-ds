import { Input } from '@thoth-dev/grid-ds'

export default function StepAndLimits() {
  return (
    <div style={{ width: 200 }}>
      <Input.Time
        label="Appointment"
        step={30}
        min="09:00"
        max="18:00"
        defaultValue="09:30"
        hint="Open from 09:00 to 18:00."
      />
    </div>
  )
}
