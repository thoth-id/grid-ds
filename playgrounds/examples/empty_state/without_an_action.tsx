import { EmptyState } from '@thoth-dev/grid-ds'

export default function WithoutAnAction() {
  return (
    <div style={{ width: '100%' }}>
      <EmptyState icon="notifications">
        <EmptyState.Title>You are all caught up</EmptyState.Title>
        <EmptyState.Description>New notifications appear here.</EmptyState.Description>
      </EmptyState>
    </div>
  )
}
