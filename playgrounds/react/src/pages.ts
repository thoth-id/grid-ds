import button from '../docs/Button'
import dialog from '../docs/Dialog'
import sparkline from '../docs/Sparkline'
import table from '../docs/Table'
import type { PageDoc } from './page'

/** The components with a full page. The others show their preview and specimen tabs. */
export const PAGES: Record<string, PageDoc | undefined> = {
  Button: button,
  Dialog: dialog,
  Sparkline: sparkline,
  Table: table
}
