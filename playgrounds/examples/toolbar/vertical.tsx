import { IconButton, Toolbar } from '@thoth-dev/grid-ds'

export default function Vertical() {
  return (
    <Toolbar label="View" orientation="vertical">
      <IconButton aria-label="List view" icon="list" />
      <IconButton aria-label="Table view" icon="table" />
      <IconButton aria-label="Chart view" icon="bar_chart" />
    </Toolbar>
  )
}
