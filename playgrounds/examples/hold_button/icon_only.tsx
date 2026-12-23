import { HoldButton } from '@thoth-dev/grid-ds'

export default function IconOnly() {
  return (
    <>
      <HoldButton aria-label="Talk" icon="mic" />
      <HoldButton aria-label="Talk" icon="mic" variant="ghost" />
      <HoldButton aria-label="Talk" disabled icon="mic" />
    </>
  )
}
