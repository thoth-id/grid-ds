import { Button, PageHeader } from '@thoth-dev/grid-ds'

export default function TitleAndActions() {
  return (
    <div style={{ width: '100%' }}>
      <PageHeader>
        <PageHeader.Title>Customers</PageHeader.Title>
        <PageHeader.Description>1,248 customers across 3 workspaces.</PageHeader.Description>
        <PageHeader.Actions>
          <Button icon="download">Export</Button>
          <Button icon="plus" variant="primary">Add customer</Button>
        </PageHeader.Actions>
      </PageHeader>
    </div>
  )
}
