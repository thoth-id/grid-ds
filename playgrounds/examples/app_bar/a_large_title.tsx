import { AppBar } from '@thoth-dev/grid-ds'
import { useRef } from 'react'

const ORDERS = [1042, 1041, 1040, 1039, 1038, 1037, 1036, 1035]

export default function ALargeTitle() {
  const scrollRef = useRef<HTMLDivElement>(null!)

  return (
    <div
      ref={scrollRef}
      style={{ border: '1px solid var(--gds-line)', height: 260, overflow: 'auto', width: 360 }}
      tabIndex={0}
    >
      <AppBar large scrollRef={scrollRef} title="Orders" />
      {ORDERS.map((order) => (
        <p key={order} style={{ margin: 0, padding: 16 }}>
          Order {order}
        </p>
      ))}
    </div>
  )
}
