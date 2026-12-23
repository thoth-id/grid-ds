import { Accordion } from '@thoth-dev/grid-ds'

export default function WithADisabledSection() {
  return (
    <div style={{ width: '100%' }}>
      <Accordion
        items={[
          { content: 'On the first day of each month.', title: 'When am I charged?', value: 'billing' },
          { content: 'Yes. Your plan stays active until the period ends.', title: 'Can I cancel?', value: 'cancel' },
          { content: 'Contact sales.', disabled: true, title: 'Invoices in other currencies', value: 'currencies' }
        ]}
      />
    </div>
  )
}
