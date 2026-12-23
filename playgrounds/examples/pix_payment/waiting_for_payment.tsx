import { PixPayment } from '@thoth-dev/grid-ds'

export default function WaitingForPayment() {
  return (
    <div style={{ maxWidth: 720, width: '100%' }}>
      <PixPayment
        amount={349.9}
        city="São Paulo"
        name="Example Store"
        pixKey="pagamentos@example.com"
        txid="ORDER1042"
      />
    </div>
  )
}
