import { Input } from '@thoth-dev/grid-ds'

const FILES = [
  new File([new Uint8Array(48000)], 'contract.pdf'),
  new File([new Uint8Array(860000)], 'photos.zip'),
  new File([new Uint8Array(12000)], 'notes.txt')
]

export default function UploadProgress() {
  return (
    <div style={{ width: 360 }}>
      <Input.File
        label="Uploads"
        multiple
        defaultValue={FILES}
        progress={{
          'contract.pdf': { status: 'done' },
          'photos.zip': { status: 'uploading', value: 40 },
          'notes.txt': { status: 'error', message: 'No connection' }
        }}
      />
    </div>
  )
}
