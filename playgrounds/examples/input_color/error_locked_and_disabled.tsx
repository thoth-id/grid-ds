import { InputColor } from '@thoth-dev/grid-ds'

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 300, width: '100%' }}>
      <InputColor
        defaultValue="#157030"
        error="Too close to the background."
        label="Accent"
      />
      <InputColor
        defaultValue="#6b3fa0"
        hint="Managed by the workspace."
        label="Brand colour"
        locked
      />
      <InputColor defaultValue="#111111" disabled label="Text colour" />
    </div>
  )
}
