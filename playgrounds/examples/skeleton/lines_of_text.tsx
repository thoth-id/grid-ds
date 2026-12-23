import { Skeleton } from '@thoth-dev/grid-ds'

export default function LinesOfText() {
  return (
    <div style={{ display: 'grid', gap: 8, maxWidth: 360, width: '100%' }}>
      <Skeleton height={20} width={160} />
      <Skeleton />
      <Skeleton />
      <Skeleton width="80%" />
    </div>
  )
}
