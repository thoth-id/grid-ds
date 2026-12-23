import { Separator } from '@thoth-dev/grid-ds'

export default function BetweenLinks() {
  return (
    <div style={{ display: 'flex', gap: 12, height: 28 }}>
      <a className="gds-link" href="https://example.com">Docs</a>
      <Separator orientation="vertical" />
      <a className="gds-link" href="https://example.com">Support</a>
      <Separator orientation="vertical" />
      <a className="gds-link" href="https://example.com">Pricing</a>
    </div>
  )
}
