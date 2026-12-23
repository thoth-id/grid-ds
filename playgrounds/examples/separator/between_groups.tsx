import { Separator } from '@thoth-dev/grid-ds'

export default function BetweenGroups() {
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 360, width: '100%' }}>
      <p className="gds-text">Signed in as ana@acme.com</p>
      <Separator />
      <p className="gds-text">Plan renews on 1 January</p>
    </div>
  )
}
