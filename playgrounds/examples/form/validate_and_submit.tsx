import { createForm } from '@thoth-dev/grid-ds'
import { useState } from 'react'

const signup = createForm({
  name: { type: 'string', required: true, minLength: 3 },
  email: { type: 'string', required: true, email: true },
  company: { type: 'string', required: true }
})

export default function ValidateAndSubmit() {
  const [sent, setSent] = useState('')

  return (
    <div style={{ width: 360 }}>
      <signup.Form
        onSubmit={(values) => setSent(`${values.name}, ${values.company}`)}
      >
        <signup.Input name="name" label="Full name" />
        <signup.Input.Email name="email" label="Email" />
        <signup.Input name="company" label="Company" />
        <div style={{ display: 'flex', gap: 12 }}>
          <signup.Submit>Sign up</signup.Submit>
          <signup.Reset>Clear</signup.Reset>
        </div>
        {sent && <span>Sent: {sent}</span>}
      </signup.Form>
    </div>
  )
}
