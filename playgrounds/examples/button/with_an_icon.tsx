import { Button } from '@thoth-dev/grid-ds'

export default function WithAnIcon() {
  return (
    <>
      <Button icon="add" variant="primary">New project</Button>
      <Button icon="download">Export CSV</Button>
    </>
  )
}
