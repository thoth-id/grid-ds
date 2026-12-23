import accordion from '../docs/Accordion'
import actionSheet from '../docs/ActionSheet'
import agenda from '../docs/Agenda'
import alert from '../docs/Alert'
import anchor from '../docs/Anchor'
import appBar from '../docs/AppBar'
import appShell from '../docs/AppShell'
import avatar from '../docs/Avatar'
import badge from '../docs/Badge'
import banner from '../docs/Banner'
import barChart from '../docs/BarChart'
import bottomSheet from '../docs/BottomSheet'
import breadcrumb from '../docs/Breadcrumb'
import button from '../docs/Button'
import calendar from '../docs/Calendar'
import card from '../docs/Card'
import cardGrid from '../docs/CardGrid'
import carousel from '../docs/Carousel'
import channelStrip from '../docs/ChannelStrip'
import chatComposer from '../docs/ChatComposer'
import chatMessage from '../docs/ChatMessage'
import chatThread from '../docs/ChatThread'
import codeBlock from '../docs/CodeBlock'
import codeEditor from '../docs/CodeEditor'
import command from '../docs/Command'
import confirm from '../docs/Confirm'
import dataList from '../docs/DataList'
import dayView from '../docs/DayView'
import dialog from '../docs/Dialog'
import downloadButton from '../docs/DownloadButton'
import emptyState from '../docs/EmptyState'
import fader from '../docs/Fader'
import field from '../docs/Field'
import flowGraph from '../docs/FlowGraph'
import form from '../docs/Form'
import group from '../docs/Group'
import holdButton from '../docs/HoldButton'
import hoverCard from '../docs/HoverCard'
import icon from '../docs/Icon'
import iconButton from '../docs/IconButton'
import input from '../docs/Input'
import inputCheckbox from '../docs/InputCheckbox'
import inputColor from '../docs/InputColor'
import inputCombobox from '../docs/InputCombobox'
import inputDate from '../docs/InputDate'
import inputDateRange from '../docs/InputDateRange'
import inputFile from '../docs/InputFile'
import inputMask from '../docs/InputMask'
import inputMultiSelect from '../docs/InputMultiSelect'
import inputNumber from '../docs/InputNumber'
import inputOTP from '../docs/InputOTP'
import inputPhoto from '../docs/InputPhoto'
import inputRadio from '../docs/InputRadio'
import inputSelect from '../docs/InputSelect'
import inputSlider from '../docs/InputSlider'
import inputSwitch from '../docs/InputSwitch'
import inputTime from '../docs/InputTime'
import installPrompt from '../docs/InstallPrompt'
import kanban from '../docs/Kanban'
import keyboardShortcuts from '../docs/KeyboardShortcuts'
import knob from '../docs/Knob'
import lineChart from '../docs/LineChart'
import list from '../docs/List'
import logView from '../docs/LogView'
import menu from '../docs/Menu'
import menubar from '../docs/Menubar'
import meter from '../docs/Meter'
import monthView from '../docs/MonthView'
import navigationMenu from '../docs/NavigationMenu'
import notificationBell from '../docs/NotificationBell'
import notificationCenter from '../docs/NotificationCenter'
import notificationPrompt from '../docs/NotificationPrompt'
import pad from '../docs/Pad'
import pageHeader from '../docs/PageHeader'
import pagination from '../docs/Pagination'
import pixPayment from '../docs/PixPayment'
import popover from '../docs/Popover'
import progress from '../docs/Progress'
import prose from '../docs/Prose'
import qrCode from '../docs/QrCode'
import resizable from '../docs/Resizable'
import scheduleToolbar from '../docs/ScheduleToolbar'
import segmentedControl from '../docs/SegmentedControl'
import sendMatrix from '../docs/SendMatrix'
import separator from '../docs/Separator'
import sidebar from '../docs/Sidebar'
import skeleton from '../docs/Skeleton'
import sortable from '../docs/Sortable'
import sparkline from '../docs/Sparkline'
import spectrum from '../docs/Spectrum'
import spinner from '../docs/Spinner'
import stat from '../docs/Stat'
import stepper from '../docs/Stepper'
import tabBar from '../docs/TabBar'
import table from '../docs/Table'
import tabs from '../docs/Tabs'
import tilePicker from '../docs/TilePicker'
import timeline from '../docs/Timeline'
import toast from '../docs/Toast'
import toggle from '../docs/Toggle'
import toggleGroup from '../docs/ToggleGroup'
import toolbar from '../docs/Toolbar'
import tooltip from '../docs/Tooltip'
import transport from '../docs/Transport'
import tree from '../docs/Tree'
import typography from '../docs/Typography'
import waveform from '../docs/Waveform'
import weekView from '../docs/WeekView'
import xyPad from '../docs/XYPad'
import type { PageDoc } from './page'

/** The components with a full page. The others show their preview and specimen tabs. */
export const PAGES: Record<string, PageDoc | undefined> = {
  Accordion: accordion,
  ActionSheet: actionSheet,
  Agenda: agenda,
  Alert: alert,
  Anchor: anchor,
  AppBar: appBar,
  AppShell: appShell,
  Avatar: avatar,
  Badge: badge,
  Banner: banner,
  BarChart: barChart,
  BottomSheet: bottomSheet,
  Breadcrumb: breadcrumb,
  Button: button,
  Calendar: calendar,
  Card: card,
  CardGrid: cardGrid,
  Carousel: carousel,
  ChannelStrip: channelStrip,
  ChatComposer: chatComposer,
  ChatMessage: chatMessage,
  ChatThread: chatThread,
  CodeBlock: codeBlock,
  CodeEditor: codeEditor,
  Command: command,
  Confirm: confirm,
  DataList: dataList,
  DayView: dayView,
  Dialog: dialog,
  DownloadButton: downloadButton,
  EmptyState: emptyState,
  Fader: fader,
  Field: field,
  FlowGraph: flowGraph,
  Form: form,
  Group: group,
  HoldButton: holdButton,
  HoverCard: hoverCard,
  Icon: icon,
  IconButton: iconButton,
  Input: input,
  InputCheckbox: inputCheckbox,
  InputColor: inputColor,
  InputCombobox: inputCombobox,
  InputDate: inputDate,
  InputDateRange: inputDateRange,
  InputFile: inputFile,
  InputMask: inputMask,
  InputMultiSelect: inputMultiSelect,
  InputNumber: inputNumber,
  InputOTP: inputOTP,
  InputPhoto: inputPhoto,
  InputRadio: inputRadio,
  InputSelect: inputSelect,
  InputSlider: inputSlider,
  InputSwitch: inputSwitch,
  InputTime: inputTime,
  InstallPrompt: installPrompt,
  Kanban: kanban,
  KeyboardShortcuts: keyboardShortcuts,
  Knob: knob,
  LineChart: lineChart,
  List: list,
  LogView: logView,
  Menu: menu,
  Menubar: menubar,
  Meter: meter,
  MonthView: monthView,
  NavigationMenu: navigationMenu,
  NotificationBell: notificationBell,
  NotificationCenter: notificationCenter,
  NotificationPrompt: notificationPrompt,
  Pad: pad,
  PageHeader: pageHeader,
  Pagination: pagination,
  PixPayment: pixPayment,
  Popover: popover,
  Progress: progress,
  Prose: prose,
  QrCode: qrCode,
  Resizable: resizable,
  ScheduleToolbar: scheduleToolbar,
  SegmentedControl: segmentedControl,
  SendMatrix: sendMatrix,
  Separator: separator,
  Sidebar: sidebar,
  Skeleton: skeleton,
  Sortable: sortable,
  Sparkline: sparkline,
  Spectrum: spectrum,
  Spinner: spinner,
  Stat: stat,
  Stepper: stepper,
  TabBar: tabBar,
  Table: table,
  Tabs: tabs,
  TilePicker: tilePicker,
  Timeline: timeline,
  Toast: toast,
  Toggle: toggle,
  ToggleGroup: toggleGroup,
  Toolbar: toolbar,
  Tooltip: tooltip,
  Transport: transport,
  Tree: tree,
  Typography: typography,
  Waveform: waveform,
  WeekView: weekView,
  XYPad: xyPad
}
