import { Timeline } from '@thoth-dev/grid-ds'

const RELEASES = [
  { time: '14 Nov', title: 'Version 4.2 released' },
  { time: '30 Oct', title: 'Version 4.1 released' },
  { time: '02 Oct', title: 'Version 4.0 released' },
  { time: '11 Sep', title: 'Version 3.9 released' },
  { time: '20 Aug', title: 'Version 3.8 released' }
]

export default function ShowMore() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <Timeline items={RELEASES} label="Releases" maxItems={2} />
    </div>
  )
}
