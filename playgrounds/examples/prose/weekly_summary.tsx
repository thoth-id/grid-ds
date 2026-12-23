import { Prose } from '@thoth-dev/grid-ds'

export default function WeeklySummary() {
  return (
    <div style={{ maxWidth: 520, width: '100%' }}>
      <Prose>
        <h2>Weekly summary</h2>
        <p>
          Revenue grew <strong>12%</strong> over the previous week. The details are
          in the <a href="https://example.com">billing report</a>, for the{' '}
          <em>operations</em> team.
        </p>
        <h3>What shipped</h3>
        <ul>
          <li>Pix refunds, behind <code>PIX_REFUNDS</code>.</li>
          <li>
            Faster invoice export:
            <ul>
              <li>CSV in under 2 seconds</li>
              <li>PDF for a single order</li>
            </ul>
          </li>
        </ul>
        <blockquote>Make it work, make it right, make it fast.</blockquote>
      </Prose>
    </div>
  )
}
