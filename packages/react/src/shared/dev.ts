import { React } from './react'

const warned = new Set<string>()

// Development builds of React freeze every element's props.
// `window.__GRID_DEV` forces the answer, for tests.
function isDev(): boolean {
  const override: unknown = typeof window === 'undefined' ? undefined : Reflect.get(window, '__GRID_DEV')

  if (typeof override === 'boolean') {
    return override
  }

  return Object.isFrozen(React.createElement('i', null).props)
}

function warnOnce(key: string, text: string): void {
  if (!isDev() || warned.has(key)) {
    return
  }

  warned.add(key)

  if (typeof console !== 'undefined') {
    console.warn('Grid: ' + text)
  }
}

export { isDev, warnOnce }
