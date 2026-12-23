export default function QuoteAndCodeBlock() {
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 480, width: '100%' }}>
      <blockquote className="gds-quote">Make it work, make it right, make it fast.</blockquote>
      <pre className="gds-pre">pnpm add @thoth-dev/grid-ds</pre>
    </div>
  )
}
