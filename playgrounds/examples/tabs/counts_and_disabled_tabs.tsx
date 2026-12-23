import { Tabs } from '@thoth-dev/grid-ds'

export default function CountsAndDisabledTabs() {
  return (
    <div style={{ width: '100%' }}>
      <Tabs
        defaultValue="tasks"
        items={[
          { content: 'Three tasks are due this week.', label: 'Overview', value: 'overview' },
          { content: 'Twelve open tasks.', count: 12, label: 'Tasks', value: 'tasks' },
          { content: 'Four files.', count: 4, label: 'Files', value: 'files' },
          { disabled: true, label: 'Billing', value: 'billing' }
        ]}
        label="Project"
      />
    </div>
  )
}
