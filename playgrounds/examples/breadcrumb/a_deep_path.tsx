import { Breadcrumb } from '@thoth-dev/grid-ds'

export default function ADeepPath() {
  return (
    <div style={{ maxWidth: 280, width: '100%' }}>
      <Breadcrumb
        items={[
          { href: '#Breadcrumb', label: 'Acme Ltda.' },
          { href: '#Breadcrumb', label: 'Projects' },
          { href: '#Breadcrumb', label: 'Website redesign' },
          { href: '#Breadcrumb', label: 'Deliverables' },
          { label: 'Home page mockup' }
        ]}
        label="Location"
      />
    </div>
  )
}
