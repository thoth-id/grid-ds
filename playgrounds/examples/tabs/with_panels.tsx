import { Tabs } from '@thoth-dev/grid-ds'

export default function WithPanels() {
  return (
    <div style={{ width: '100%' }}>
      <Tabs
        items={[
          { content: 'Three tasks are due this week.', label: 'Overview', value: 'overview' },
          { content: 'Review the contract and send the invoice.', label: 'Tasks', value: 'tasks' },
          { content: 'The brief and two drafts.', label: 'Files', value: 'files' }
        ]}
        label="Project"
      />
    </div>
  )
}
