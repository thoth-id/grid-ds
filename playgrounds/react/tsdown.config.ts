import { readFileSync } from 'node:fs'
import { defineConfig } from 'tsdown'

const RAW = '?raw'
const RAW_ID = '\0raw:'

// `import source from './File.tsx?raw'` gives the text of the file, which the page shows as the code of an example.
const rawText = {
  name: 'raw-text',
  async resolveId(
    this: { resolve: (source: string, importer?: string) => Promise<{ id: string } | null> },
    source: string,
    importer?: string
  ) {
    if (!source.endsWith(RAW)) {
      return null
    }

    const file = await this.resolve(source.slice(0, -RAW.length), importer)

    return file && RAW_ID + file.id
  },
  load(id: string) {
    if (!id.startsWith(RAW_ID)) {
      return null
    }

    return {
      code: `export default ${JSON.stringify(readFileSync(id.slice(RAW_ID.length), 'utf8'))}`,
      moduleType: 'js' as const
    }
  }
}

// Paths are relative to this folder. scripts/playground.py runs it.
export default defineConfig({
  deps: {
    neverBundle: ['@thoth-dev/grid-ds', 'react', 'react-dom', 'react-dom/client']
  },
  dts: false,
  entry: { app: 'src/main.tsx' },
  format: 'iife',
  // Classic JSX, so the page needs no `react/jsx-runtime`: React is a global, and so are the other externals.
  inputOptions: {
    transform: { jsx: { runtime: 'classic' } }
  },
  outDir: '../../harness/playgrounds/react',
  outputOptions: {
    entryFileNames: '[name].js',
    globals: {
      '@thoth-dev/grid-ds': 'Grid',
      react: 'React',
      'react-dom': 'ReactDOM',
      'react-dom/client': 'ReactDOM'
    }
  },
  platform: 'browser',
  plugins: [rawText],
  target: 'es2022',
  tsconfig: 'tsconfig.json'
})
