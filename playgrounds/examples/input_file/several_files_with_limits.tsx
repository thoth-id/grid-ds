import { Input } from '@thoth-dev/grid-ds'

const FILES = [
  new File([new Uint8Array(48000)], 'brief.pdf', { type: 'application/pdf' }),
  new File([new Uint8Array(1200000)], 'floor-plan.png', { type: 'image/png' })
]

export default function SeveralFilesWithLimits() {
  return (
    <div style={{ width: 360 }}>
      <Input.File
        label="Documents"
        hint="PDF or images, 3 files, 2 MB each."
        multiple
        accept={['.pdf', 'image/*']}
        maxFiles={3}
        maxSize={2 * 1024 * 1024}
        defaultValue={FILES}
      />
    </div>
  )
}
