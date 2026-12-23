import { Accordion } from '@thoth-dev/grid-ds'

export default function SeveralOpen() {
  return (
    <div style={{ width: '100%' }}>
      <Accordion
        defaultValue={['billing', 'cancel']}
        items={[
          { content: 'On the first day of each month.', title: 'When am I charged?', value: 'billing' },
          { content: 'Yes. Your plan stays active until the period ends.', title: 'Can I cancel?', value: 'cancel' },
          { content: 'Within 14 days of the first payment.', title: 'Do you offer refunds?', value: 'refunds' }
        ]}
        type="multiple"
      />
    </div>
  )
}
