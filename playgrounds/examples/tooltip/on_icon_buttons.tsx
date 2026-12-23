import { IconButton, Tooltip } from '@thoth-dev/grid-ds'

export default function OnIconButtons() {
  return (
    <>
      <Tooltip content="Edit">
        <IconButton aria-label="Edit" icon="edit" />
      </Tooltip>
      <Tooltip content="Delete">
        <IconButton aria-label="Delete" icon="delete" />
      </Tooltip>
    </>
  )
}
