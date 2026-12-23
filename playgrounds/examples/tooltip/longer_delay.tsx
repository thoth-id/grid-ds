import { IconButton, Tooltip } from '@thoth-dev/grid-ds'

export default function LongerDelay() {
  return (
    <Tooltip content="Help" delay={1000}>
      <IconButton aria-label="Help" icon="help" />
    </Tooltip>
  )
}
