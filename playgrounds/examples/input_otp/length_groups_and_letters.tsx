import { Input } from '@thoth-dev/grid-ds'

export default function LengthGroupsAndLetters() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Input.OTP label="PIN" length={4} defaultValue="48" />
      <Input.OTP label="Grouped code" groupSize={3} defaultValue="123456" />
      <Input.OTP label="Invite code" pattern="alphanumeric" defaultValue="A1B2" />
    </div>
  )
}
