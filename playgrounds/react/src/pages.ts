import button from '../docs/Button'
import channelStrip from '../docs/ChannelStrip'
import dialog from '../docs/Dialog'
import downloadButton from '../docs/DownloadButton'
import fader from '../docs/Fader'
import group from '../docs/Group'
import holdButton from '../docs/HoldButton'
import iconButton from '../docs/IconButton'
import knob from '../docs/Knob'
import menu from '../docs/Menu'
import meter from '../docs/Meter'
import pad from '../docs/Pad'
import segmentedControl from '../docs/SegmentedControl'
import sendMatrix from '../docs/SendMatrix'
import sparkline from '../docs/Sparkline'
import spectrum from '../docs/Spectrum'
import table from '../docs/Table'
import tilePicker from '../docs/TilePicker'
import toggle from '../docs/Toggle'
import toggleGroup from '../docs/ToggleGroup'
import toolbar from '../docs/Toolbar'
import transport from '../docs/Transport'
import waveform from '../docs/Waveform'
import xyPad from '../docs/XYPad'
import type { PageDoc } from './page'

/** The components with a full page. The others show their preview and specimen tabs. */
export const PAGES: Record<string, PageDoc | undefined> = {
  Button: button,
  ChannelStrip: channelStrip,
  Dialog: dialog,
  DownloadButton: downloadButton,
  Fader: fader,
  Group: group,
  HoldButton: holdButton,
  IconButton: iconButton,
  Knob: knob,
  Menu: menu,
  Meter: meter,
  Pad: pad,
  SegmentedControl: segmentedControl,
  SendMatrix: sendMatrix,
  Sparkline: sparkline,
  Spectrum: spectrum,
  Table: table,
  TilePicker: tilePicker,
  Toggle: toggle,
  ToggleGroup: toggleGroup,
  Toolbar: toolbar,
  Transport: transport,
  Waveform: waveform,
  XYPad: xyPad
}
