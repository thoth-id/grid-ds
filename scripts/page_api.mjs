// Prints the API tables and the anatomy of every full React page as JSON. scripts/page_api.py runs it.
import { build } from 'tsdown'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import config from '../playgrounds/react/tsdown.config.ts'

const REACT = fileURLToPath(new URL('../playgrounds/react/', import.meta.url))
const OUT = fileURLToPath(new URL('../harness/playgrounds/api/', import.meta.url))

// The pages are read, not rendered, so any value stands for React and Grid.
const stub = new Proxy(() => {}, {
  apply: () => stub,
  construct: () => stub,
  get(_target, key) {
    if (key === Symbol.toPrimitive) {
      return () => ''
    }

    return key === Symbol.iterator ? function* () {} : stub
  }
})

await build({
  ...config,
  config: false,
  cwd: REACT,
  entry: { pages: 'src/pages.ts' },
  globalName: 'Pages',
  logLevel: 'error',
  outDir: OUT
})

Object.assign(globalThis, { Grid: stub, React: stub, ReactDOM: stub })
vm.runInThisContext(readFileSync(`${OUT}pages.js`, 'utf8'))

const pages = Object.entries(globalThis.Pages.PAGES).map(([name, page]) => [name, {
  anatomy: page.anatomy,
  api: page.api
}])

console.log(JSON.stringify(Object.fromEntries(pages)))
