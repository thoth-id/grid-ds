import * as Grid from './index'

declare global {
  interface Window {
    Grid: typeof Grid
  }
}

window.Grid = Object.assign(window.Grid || {}, Grid)
