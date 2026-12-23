import { Input } from '@thoth-dev/grid-ds'

export default function DropZone() {
  return (
    <div style={{ width: 360 }}>
      <Input.File label="Attachment" hint="Any file, up to 5 MB." maxSize={5 * 1024 * 1024} />
    </div>
  )
}
