import { QrCode } from '@thoth-dev/grid-ds'

export default function Sizes() {
  return (
    <div style={{ alignItems: 'flex-end', display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      <QrCode value="https://example.com" size={160} />
      <QrCode value="https://example.com" />
      <QrCode value="https://example.com" size={240} />
    </div>
  )
}
