import { Progress } from '@thoth-dev/grid-ds'

export default function UnknownLength() {
  return (
    <div style={{ display: 'grid', gap: 8, maxWidth: 360, width: '100%' }}>
      <span>Syncing your data</span>
      <Progress label="Syncing your data" />
    </div>
  )
}
