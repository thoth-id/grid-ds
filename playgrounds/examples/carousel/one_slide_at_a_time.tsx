import { Carousel } from '@thoth-dev/grid-ds'

export default function OneSlideAtATime() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <Carousel label="Release notes" slideWidth="100%">
        <div style={{ padding: 24 }}>Invoices can be paid with Pix.</div>
        <div style={{ padding: 24 }}>Reports export to CSV and PDF.</div>
        <div style={{ padding: 24 }}>Teams can have more than one owner.</div>
      </Carousel>
    </div>
  )
}
