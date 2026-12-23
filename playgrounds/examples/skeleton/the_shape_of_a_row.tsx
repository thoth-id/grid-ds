import { Skeleton } from '@thoth-dev/grid-ds'

export default function TheShapeOfARow() {
  return (
    <div style={{ display: 'flex', gap: 12, maxWidth: 360, width: '100%' }}>
      <Skeleton height={32} width={32} />
      <div style={{ display: 'grid', flex: 1, gap: 4 }}>
        <Skeleton height={14} width="60%" />
        <Skeleton height={14} width="40%" />
      </div>
    </div>
  )
}
