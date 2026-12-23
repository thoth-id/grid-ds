import { createForm } from '@thoth-dev/grid-ds'

const account = createForm({
  password: { type: 'string', required: true, minLength: 8 },
  confirm: { type: 'string', required: true }
})

export default function RulesAcrossFields() {
  return (
    <div style={{ width: 360 }}>
      <account.Form
        validate={(values) => {
          if (values.confirm !== values.password) {
            return { confirm: 'The passwords differ.' }
          }
        }}
        onSubmit={() => {}}
      >
        <account.Input.Password name="password" label="New password" />
        <account.Input.Password name="confirm" label="Repeat the password" />
        <div>
          <account.Submit>Save password</account.Submit>
        </div>
      </account.Form>
    </div>
  )
}
