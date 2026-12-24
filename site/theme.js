// Runs before the page is drawn, so it does not flash in the other theme.
document.documentElement.setAttribute(
  'data-gds-theme',
  matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
)
