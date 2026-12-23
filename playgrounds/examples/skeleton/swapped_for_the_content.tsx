import { Button, DataList, Skeleton } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const RECORD = [
  { label: 'Client', value: 'Acme Inc' },
  { label: 'Total', value: 'R$ 1,240.00' }
]

const PLACEHOLDER = [
  { label: 'Client', value: <Skeleton width={120} /> },
  { label: 'Total', value: <Skeleton width={80} /> }
]

export default function SwappedForTheContent() {
  const [isLoaded, setIsLoaded] = useState(false)

  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 360, width: '100%' }}>
      <div aria-busy={!isLoaded}>
        <DataList items={isLoaded ? RECORD : PLACEHOLDER} />
      </div>
      <Button onClick={() => setIsLoaded(!isLoaded)}>
        {isLoaded ? 'Show loading' : 'Show content'}
      </Button>
    </div>
  )
}
