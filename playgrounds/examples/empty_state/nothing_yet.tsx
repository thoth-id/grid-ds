import { Button, EmptyState } from '@thoth-dev/grid-ds'

export default function NothingYet() {
  return (
    <div style={{ width: '100%' }}>
      <EmptyState icon="folder">
        <EmptyState.Title>No projects yet</EmptyState.Title>
        <EmptyState.Description>Projects you create appear here.</EmptyState.Description>
        <EmptyState.Actions>
          <Button icon="add" variant="primary">New project</Button>
        </EmptyState.Actions>
      </EmptyState>
    </div>
  )
}
