import { defineConfig } from 'tsdown';

const deps = { neverBundle: ['react', 'react-dom'] };

export default defineConfig([
  {
    entry: { bundle: 'react/global.ts' },
    format: 'iife',
    platform: 'browser',
    target: 'es2018',
    deps,
    dts: false,
    clean: false,
    outputOptions: { entryFileNames: '[name].js', globals: { react: 'React', 'react-dom': 'ReactDOM' } },
  },
  {
    entry: { index: 'react/index.ts' },
    format: 'esm',
    platform: 'browser',
    target: 'es2018',
    deps,
    dts: true,
    clean: false,
    outputOptions: { entryFileNames: '[name].js', banner: "'use client';" },
  },
]);
