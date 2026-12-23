import { PixPayment } from '@thoth-dev/grid-ds'

export default function PayerTypesTheAmount() {
  return (
    <div style={{ maxWidth: 720, width: '100%' }}>
      <PixPayment
        city="São Paulo"
        description="Donation"
        name="Example Store"
        pixKey="pagamentos@example.com"
      />
    </div>
  )
}
