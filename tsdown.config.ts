import { defineConfig } from 'tsdown'

const deps = {
  neverBundle: ['react', 'react-dom']
}

export default defineConfig([
  {
    clean: false,
    deps,
    dts: false,
    entry: { bundle: 'packages/react/src/global.ts' },
    format: 'iife',
    outputOptions: {
      entryFileNames: '[name].js',
      globals: {
        react: 'React',
        'react-dom': 'ReactDOM'
      }
    },
    platform: 'browser',
    target: 'es2018'
  },
  {
    clean: false,
    deps,
    dts: true,
    entry: { index: 'packages/react/src/index.ts' },
    format: 'esm',
    outputOptions: {
      banner: "'use client';",
      entryFileNames: '[name].js'
    },
    platform: 'browser',
    target: 'es2018'
  }
])
