import { Prose } from '@thoth-dev/grid-ds'

export default function ArticlePage() {
  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <Prose size="lg">
        <h1>Rollback</h1>
        <p>To undo the change, run this:</p>
        <pre><code>{'acme deploy --tag v1.8.2\nacme migrate down 1'}</code></pre>
        <ol>
          <li>Check the logs.</li>
          <li>Tell the team.</li>
        </ol>
      </Prose>
    </div>
  )
}
