import { DataList } from '@thoth-dev/grid-ds'

export default function ARecord() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <DataList
        items={[
          { label: 'Client', value: 'Acme Inc' },
          { label: 'Contact', value: 'Marina Souza' },
          { label: 'City', value: 'Campinas, SP' }
        ]}
      />
    </div>
  )
}
