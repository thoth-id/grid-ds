import { Tabs } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function AsPageNavigation() {
  const [page, setPage] = useState('orders')

  return (
    <div style={{ width: '100%' }}>
      <Tabs
        items={[
          { label: 'Orders', value: 'orders' },
          { label: 'Products', value: 'products' },
          { label: 'Customers', value: 'customers' }
        ]}
        label="Store"
        value={page}
        onValueChange={setPage}
      />
      <p style={{ marginTop: 16 }}>The app draws the {page} page here.</p>
    </div>
  )
}
