import { IconButton, Tooltip } from '@thoth-dev/grid-ds'

export default function WithATooltip() {
  return (
    <>
      <Tooltip content="Refresh the list">
        <IconButton aria-label="Refresh the list" icon="refresh" />
      </Tooltip>
      <Tooltip content="Copy link">
        <IconButton aria-label="Copy link" icon="content_copy" />
      </Tooltip>
    </>
  )
}
