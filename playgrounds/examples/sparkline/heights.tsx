import { Sparkline } from '@thoth-dev/grid-ds'

const ORDERS = [18, 22, 21, 27, 31, 29, 36, 41]

export default function Heights() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Sparkline data={ORDERS} height={24} label="Orders, 24px" />
      <Sparkline data={ORDERS} label="Orders, 32px" />
      <Sparkline data={ORDERS} height={48} label="Orders, 48px" />
    </div>
  )
}
