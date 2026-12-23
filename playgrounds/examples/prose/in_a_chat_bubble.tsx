import { Prose } from '@thoth-dev/grid-ds'

export default function InAChatBubble() {
  return (
    <div style={{ border: '1px solid var(--gds-line)', maxWidth: 360, padding: 16 }}>
      <Prose size="sm">
        <p>
          Here is the <strong>short version</strong>: run <code>acme sync</code> and
          wait for the green check.
        </p>
        <ul>
          <li>Takes about a minute</li>
          <li>Safe to repeat</li>
        </ul>
      </Prose>
    </div>
  )
}
