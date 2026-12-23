import { Button, createForm } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const contact = createForm({ phones: [{ number: 'string' }] })

export default function ADynamicList() {
  const [sent, setSent] = useState('')

  return (
    <div style={{ width: 360 }}>
      <contact.Form
        initialValues={{ phones: [{}] }}
        onSubmit={(values) => setSent(values.phones.map((phone) => phone.number).join(', '))}
      >
        <contact.List name="phones" add="Add phone">
          {(phone, item) => (
            <div style={{ display: 'flex', alignItems: 'end', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <phone.Input.Tel name="number" label="Phone" required />
              </div>
              <Button variant="ghost" onClick={item.remove}>Remove</Button>
            </div>
          )}
        </contact.List>
        <div>
          <contact.Submit>Save</contact.Submit>
        </div>
        {sent && <span>Saved: {sent}</span>}
      </contact.Form>
    </div>
  )
}
