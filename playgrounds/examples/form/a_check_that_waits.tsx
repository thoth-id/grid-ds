import { createForm } from '@thoth-dev/grid-ds'

const profile = createForm({ username: 'string' })

/** Stands for a request to the server. */
function findUser(name: string): Promise<boolean> {
  return new Promise((resolve) => setTimeout(() => resolve(name === 'ana'), 800))
}

export default function ACheckThatWaits() {
  return (
    <div style={{ width: 360 }}>
      <profile.Form onSubmit={() => {}}>
        <profile.Input
          name="username"
          label="Username"
          hint="The name ana is taken."
          required
          validate={(value) =>
            findUser(value).then((isTaken) => (isTaken ? 'This name is taken.' : undefined))
          }
        />
        <div>
          <profile.Submit>Save</profile.Submit>
        </div>
      </profile.Form>
    </div>
  )
}
