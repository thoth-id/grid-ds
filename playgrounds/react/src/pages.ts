import agenda from '../docs/Agenda'
import alert from '../docs/Alert'
import avatar from '../docs/Avatar'
import badge from '../docs/Badge'
import banner from '../docs/Banner'
import barChart from '../docs/BarChart'
import button from '../docs/Button'
import channelStrip from '../docs/ChannelStrip'
import chatComposer from '../docs/ChatComposer'
import chatMessage from '../docs/ChatMessage'
import chatThread from '../docs/ChatThread'
import codeBlock from '../docs/CodeBlock'
import confirm from '../docs/Confirm'
import dataList from '../docs/DataList'
import dayView from '../docs/DayView'
import dialog from '../docs/Dialog'
import downloadButton from '../docs/DownloadButton'
import emptyState from '../docs/EmptyState'
import fader from '../docs/Fader'
import flowGraph from '../docs/FlowGraph'
import group from '../docs/Group'
import holdButton from '../docs/HoldButton'
import iconButton from '../docs/IconButton'
import kanban from '../docs/Kanban'
import knob from '../docs/Knob'
import lineChart from '../docs/LineChart'
import list from '../docs/List'
import logView from '../docs/LogView'
import menu from '../docs/Menu'
import meter from '../docs/Meter'
import monthView from '../docs/MonthView'
import notificationBell from '../docs/NotificationBell'
import notificationCenter from '../docs/NotificationCenter'
import pad from '../docs/Pad'
import progress from '../docs/Progress'
import scheduleToolbar from '../docs/ScheduleToolbar'
import segmentedControl from '../docs/SegmentedControl'
import sendMatrix from '../docs/SendMatrix'
import skeleton from '../docs/Skeleton'
import sortable from '../docs/Sortable'
import sparkline from '../docs/Sparkline'
import spectrum from '../docs/Spectrum'
import spinner from '../docs/Spinner'
import stat from '../docs/Stat'
import table from '../docs/Table'
import tilePicker from '../docs/TilePicker'
import timeline from '../docs/Timeline'
import toast from '../docs/Toast'
import toggle from '../docs/Toggle'
import toggleGroup from '../docs/ToggleGroup'
import toolbar from '../docs/Toolbar'
import transport from '../docs/Transport'
import tree from '../docs/Tree'
import waveform from '../docs/Waveform'
import weekView from '../docs/WeekView'
import xyPad from '../docs/XYPad'
import type { PageDoc } from './page'

/** The components with a full page. The others show their preview and specimen tabs. */
export const PAGES: Record<string, PageDoc | undefined> = {
  Agenda: agenda,
  Alert: alert,
  Avatar: avatar,
  Badge: badge,
  Banner: banner,
  BarChart: barChart,
  Button: button,
  ChannelStrip: channelStrip,
  ChatComposer: chatComposer,
  ChatMessage: chatMessage,
  ChatThread: chatThread,
  CodeBlock: codeBlock,
  Confirm: confirm,
  DataList: dataList,
  DayView: dayView,
  Dialog: dialog,
  DownloadButton: downloadButton,
  EmptyState: emptyState,
  Fader: fader,
  FlowGraph: flowGraph,
  Group: group,
  HoldButton: holdButton,
  IconButton: iconButton,
  Kanban: kanban,
  Knob: knob,
  LineChart: lineChart,
  List: list,
  LogView: logView,
  Menu: menu,
  Meter: meter,
  MonthView: monthView,
  NotificationBell: notificationBell,
  NotificationCenter: notificationCenter,
  Pad: pad,
  Progress: progress,
  ScheduleToolbar: scheduleToolbar,
  SegmentedControl: segmentedControl,
  SendMatrix: sendMatrix,
  Skeleton: skeleton,
  Sortable: sortable,
  Sparkline: sparkline,
  Spectrum: spectrum,
  Spinner: spinner,
  Stat: stat,
  Table: table,
  TilePicker: tilePicker,
  Timeline: timeline,
  Toast: toast,
  Toggle: toggle,
  ToggleGroup: toggleGroup,
  Toolbar: toolbar,
  Transport: transport,
  Tree: tree,
  Waveform: waveform,
  WeekView: weekView,
  XYPad: xyPad
}
