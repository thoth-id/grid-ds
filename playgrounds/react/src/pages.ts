import button from '../docs/Button'
import dialog from '../docs/Dialog'
import downloadButton from '../docs/DownloadButton'
import group from '../docs/Group'
import holdButton from '../docs/HoldButton'
import iconButton from '../docs/IconButton'
import menu from '../docs/Menu'
import pad from '../docs/Pad'
import segmentedControl from '../docs/SegmentedControl'
import sparkline from '../docs/Sparkline'
import table from '../docs/Table'
import tilePicker from '../docs/TilePicker'
import toggle from '../docs/Toggle'
import toggleGroup from '../docs/ToggleGroup'
import toolbar from '../docs/Toolbar'
import type { PageDoc } from './page'

/** The components with a full page. The others show their preview and specimen tabs. */
export const PAGES: Record<string, PageDoc | undefined> = {
  Button: button,
  Dialog: dialog,
  DownloadButton: downloadButton,
  Group: group,
  HoldButton: holdButton,
  IconButton: iconButton,
  Menu: menu,
  Pad: pad,
  SegmentedControl: segmentedControl,
  Sparkline: sparkline,
  Table: table,
  TilePicker: tilePicker,
  Toggle: toggle,
  ToggleGroup: toggleGroup,
  Toolbar: toolbar
}
