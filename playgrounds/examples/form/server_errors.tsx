import { createForm } from '@thoth-dev/grid-ds'
import { useRef, useState } from 'react'

const invite = createForm({ email: { type: 'string', required: true, email: true } })

export default function ServerErrors() {
  const attempts = useRef(0)
  const [sent, setSent] = useState(false)

  function send(): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        attempts.current += 1

        if (attempts.current > 1) {
          setSent(true)
          resolve()

          return
        }

        reject({
          fieldErrors: { email: 'This person is already in the team.' },
          formError: 'The invite was not sent.'
        })
      }, 600)
    })
  }

  return (
    <div style={{ width: 360 }}>
      <invite.Form onSubmit={send}>
        <invite.Input.Email name="email" label="Email" />
        <div>
          <invite.Submit>Send invite</invite.Submit>
        </div>
        {sent && <span>Invite sent</span>}
      </invite.Form>
    </div>
  )
}
