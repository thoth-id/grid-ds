import { PixPayment } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function Countdown() {
  const [expiresAt, setExpiresAt] = useState<number>()

  return (
    <div style={{ maxWidth: 720, width: '100%' }}>
      <PixPayment
        amount={89}
        city="São Paulo"
        expiresAt={expiresAt}
        name="Example Store"
        pixKey="pagamentos@example.com"
        status={expiresAt === undefined ? 'expired' : undefined}
        onRegenerate={() => setExpiresAt(Date.now() + 15 * 60_000)}
      />
    </div>
  )
}
