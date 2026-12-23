import { Input } from '@thoth-dev/grid-ds'

const FILE = new File([new Uint8Array(48000)], 'contract.pdf')

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 360 }}>
      <Input.File label="Contract" error="Attach the signed contract." />
      <Input.File label="Signed copy" defaultValue={FILE} locked />
      <Input.File label="Old copy" layout="button" defaultValue={FILE} disabled />
    </div>
  )
}
