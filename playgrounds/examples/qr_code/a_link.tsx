import { QrCode } from '@thoth-dev/grid-ds'

export default function ALink() {
  return <QrCode value="https://example.com" label="QR code for example.com" />
}
