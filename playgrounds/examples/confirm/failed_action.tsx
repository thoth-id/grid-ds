import { Button, Confirm } from '@thoth-dev/grid-ds'

function send() {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error('The server did not answer.')), 800)
  })
}

export default function FailedAction() {
  return (
    <Confirm
      actionLabel="Send invoice"
      description="The invoice goes to billing@acme.com."
      title="Send the invoice?"
      onAction={send}
    >
      <Confirm.Trigger>
        <Button>Send invoice</Button>
      </Confirm.Trigger>
    </Confirm>
  )
}
