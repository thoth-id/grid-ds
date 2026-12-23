export default function InlineStyles() {
  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 480, width: '100%' }}>
      <p className="gds-text">
        Read the <a className="gds-link" href="https://example.com">setup guide</a>.
      </p>
      <p className="gds-text">
        Set the key in <code className="gds-code">BILLING_KEY</code>.
      </p>
      <p className="gds-text">
        Press <kbd className="gds-kbd">Ctrl</kbd> <kbd className="gds-kbd">K</kbd> to
        search.
      </p>
    </div>
  )
}
