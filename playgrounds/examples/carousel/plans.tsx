import { Carousel } from '@thoth-dev/grid-ds'

const PLANS = [
  { name: 'Free', price: 'R$ 0' },
  { name: 'Pro', price: 'R$ 29' },
  { name: 'Team', price: 'R$ 79' },
  { name: 'Business', price: 'R$ 199' }
]

export default function Plans() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <Carousel label="Plans" slideWidth="40%">
        {PLANS.map((plan) => (
          <div key={plan.name} style={{ padding: 24 }}>
            <div className="gds-h3">{plan.name}</div>
            <p className="gds-text gds-muted">{plan.price} per month</p>
          </div>
        ))}
      </Carousel>
    </div>
  )
}
