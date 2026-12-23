import { IconButton } from '@thoth-dev/grid-ds'

export default function VariantsAndTones() {
  return (
    <>
      <IconButton aria-label="Add" icon="add" variant="primary" />
      <IconButton aria-label="Edit" icon="edit" />
      <IconButton aria-label="More actions" icon="more_vert" variant="ghost" />
      <IconButton aria-label="Delete" icon="delete" tone="danger" />
    </>
  )
}
