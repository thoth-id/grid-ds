import { Input } from '@thoth-dev/grid-ds'

export default function AButton() {
  return (
    <Input.File
      label="Logo"
      layout="button"
      accept={['.svg', '.png']}
      hint="SVG or PNG."
    />
  )
}
