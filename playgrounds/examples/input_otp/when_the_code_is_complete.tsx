import { Input } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function WhenTheCodeIsComplete() {
  const [sent, setSent] = useState<string | null>(null)

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Input.OTP label="Verification code" onComplete={setSent} />
      <span>{sent ? `Sent ${sent}` : 'Waiting for six digits'}</span>
    </div>
  )
}
