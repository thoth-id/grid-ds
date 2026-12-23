import { Carousel } from '@thoth-dev/grid-ds'

const QUOTES = [
  { author: 'Ana Souza', text: 'We close the month in a day.' },
  { author: 'Bruno Lima', text: 'The team found its way without training.' },
  { author: 'Carla Dias', text: 'Refunds take two clicks now.' }
]

export default function Testimonials() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <Carousel label="What customers say">
        {QUOTES.map((quote) => (
          <div key={quote.author} style={{ padding: 24 }}>
            <blockquote className="gds-quote">{quote.text}</blockquote>
            <p className="gds-text gds-muted">{quote.author}</p>
          </div>
        ))}
      </Carousel>
    </div>
  )
}
