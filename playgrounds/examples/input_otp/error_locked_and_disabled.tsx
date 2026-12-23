import { Input } from '@thoth-dev/grid-ds'

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Input.OTP label="Code" defaultValue="120394" error="This code expired." />
      <Input.OTP label="Locked code" defaultValue="582104" locked />
      <Input.OTP label="Disabled code" disabled />
    </div>
  )
}
