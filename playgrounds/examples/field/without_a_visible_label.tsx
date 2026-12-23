import { Input } from '@thoth-dev/grid-ds'

export default function WithoutAVisibleLabel() {
  return (
    <div style={{ width: 320 }}>
      <Input
        aria-label="Search projects"
        placeholder="Search projects"
        hint="Name or client."
      />
    </div>
  )
}
