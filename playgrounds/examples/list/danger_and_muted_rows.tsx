import { List } from '@thoth-dev/grid-ds'

export default function DangerAndMutedRows() {
  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <List label="Data">
        <List.Row description="Not available on your plan." icon="download" muted title="Beta exports" />
        <List.Row icon="delete" title="Delete all data" tone="danger" onClick={() => {}} />
      </List>
    </div>
  )
}
