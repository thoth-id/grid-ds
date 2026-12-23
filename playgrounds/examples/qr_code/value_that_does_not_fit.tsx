import { QrCode } from '@thoth-dev/grid-ds'

export default function ValueThatDoesNotFit() {
  return <QrCode value={'a'.repeat(413)} />
}
