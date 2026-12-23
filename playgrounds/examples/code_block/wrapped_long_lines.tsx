import { CodeBlock } from '@thoth-dev/grid-ds'

const JSON_TEXT = '{"order": 4821, "customer": "Marina Souza",'
  + ' "status": "scheduled", "note": "Delivery on Saturday, after 2 pm,'
  + ' at the lobby of block B"}'

export default function WrappedLongLines() {
  return (
    <div style={{ maxWidth: 480, width: '100%' }}>
      <CodeBlock code={JSON_TEXT} lineNumbers title="response.json" wrap />
    </div>
  )
}
