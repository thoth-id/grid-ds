import { Button, EmptyState } from '@thoth-dev/grid-ds'

export default function NoResults() {
  return (
    <div style={{ width: '100%' }}>
      <EmptyState icon="search">
        <EmptyState.Title>No invoice matches</EmptyState.Title>
        <EmptyState.Description>Try another client or clear the filters.</EmptyState.Description>
        <EmptyState.Actions>
          <Button>Clear filters</Button>
        </EmptyState.Actions>
      </EmptyState>
    </div>
  )
}
