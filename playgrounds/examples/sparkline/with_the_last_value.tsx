import { Sparkline } from '@thoth-dev/grid-ds'

export default function WithTheLastValue() {
  return (
    <div style={{ width: 280 }}>
      <Sparkline
        data={[18, 22, 21, 27, 31, 29, 36, 41]}
        label="Orders"
        showLast
      />
    </div>
  )
}
