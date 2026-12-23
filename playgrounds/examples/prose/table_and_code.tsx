import { CodeBlock, Prose } from '@thoth-dev/grid-ds'

const CONFIG = '[billing]\nclose_day = 1\ncurrency = "BRL"'

export default function TableAndCode() {
  return (
    <div style={{ maxWidth: 520, width: '100%' }}>
      <Prose>
        <h3>Orders by store</h3>
        <table>
          <thead>
            <tr><th>Store</th><th>Orders</th><th>Revenue</th></tr>
          </thead>
          <tbody>
            <tr><td>São Paulo</td><td>1.284</td><td>R$ 182.400,00</td></tr>
            <tr><td>Curitiba</td><td>642</td><td>R$ 74.950,00</td></tr>
          </tbody>
        </table>
        <hr />
        <p>A code block keeps its own look inside the text.</p>
        <CodeBlock title="config.toml" code={CONFIG} />
      </Prose>
    </div>
  )
}
