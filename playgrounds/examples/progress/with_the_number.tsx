import { Progress } from '@thoth-dev/grid-ds'

export default function WithTheNumber() {
  return (
    <div style={{ display: 'grid', gap: 8, maxWidth: 360, width: '100%' }}>
      <span>Uploading photos, 64%</span>
      <Progress label="Uploading photos" value={64} />
    </div>
  )
}
