import { Group, IconButton } from '@thoth-dev/grid-ds'

export default function JoinedInAGroup() {
  return (
    <Group label="File actions">
      <IconButton aria-label="Edit" icon="edit" />
      <IconButton aria-label="Copy" icon="content_copy" />
      <IconButton aria-label="Download" icon="download" />
    </Group>
  )
}
