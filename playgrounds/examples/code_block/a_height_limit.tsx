import { CodeBlock } from '@thoth-dev/grid-ds'

const CODE = `async function createOrder(customer) {
  const response = await fetch('/v1/orders', {
    method: 'POST',
    body: JSON.stringify({ customer })
  })

  return response.json()
}`

export default function AHeightLimit() {
  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <CodeBlock code={CODE} maxHeight={96} title="orders.js" />
    </div>
  )
}
