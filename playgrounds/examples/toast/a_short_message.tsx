import { Button, Toast } from '@thoth-dev/grid-ds'

export default function AShortMessage() {
  return <Button onClick={() => Toast.show('Link copied')}>Copy link</Button>
}
