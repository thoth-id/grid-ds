import type { Density, Theme } from './page'

export const THEMES = [
  {
    label: 'Light',
    value: 'light'
  },
  {
    label: 'Dark',
    value: 'dark'
  }
]

export const DENSITIES = [
  {
    label: 'Compact',
    value: 'compact'
  },
  {
    label: 'Default',
    value: 'default'
  },
  {
    label: 'Comfortable',
    value: 'comfortable'
  }
]

export function toTheme(value: string | null): Theme {
  if (value === 'dark' || value === 'light') {
    return value
  }

  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function toDensity(value: string | null): Density {
  if (value === 'comfortable' || value === 'compact') {
    return value
  }

  return 'default'
}
