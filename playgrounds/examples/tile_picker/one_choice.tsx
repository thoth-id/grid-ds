import { TilePicker } from '@thoth-dev/grid-ds'

export default function OneChoice() {
  return (
    <div style={{ width: '100%', maxWidth: 560 }}>
      <TilePicker
        columns={3}
        defaultValue="editor"
        items={[
          {
            value: 'browser',
            label: 'Browser',
            description: 'Grid docs',
            icon: 'web'
          },
          {
            value: 'editor',
            label: 'Editor',
            description: 'main.rs',
            icon: 'code'
          },
          {
            value: 'terminal',
            label: 'Terminal',
            description: 'zsh',
            icon: 'terminal',
            disabled: true
          }
        ]}
        label="Window to share"
      />
    </div>
  )
}
