import { fontIconNames } from './icon-names'

// Short names kept from the first release; any other name is passed to Material Symbols as is.
export const ICONS = {
  caret: 'arrow_drop_down',
  left: 'arrow_left',
  right: 'arrow_right',
  check: 'check',
  calendar: 'calendar_today',
  clock: 'schedule',
  info: 'info',
  warning: 'warning',
  success: 'check_circle',
  danger: 'error',
  plus: 'add',
  close: 'close',
  more: 'more_horiz',
  search: 'search',
  user: 'person',
  home: 'home',
  folder: 'folder',
  chart: 'bar_chart',
  inbox: 'inbox',
  menu: 'menu',
  settings: 'tune',
  grip: 'drag_indicator'
} as const

/**
 * Short Grid names, any name of the icon font list (`iconNames`),
 * or any other Material Symbols name such as 'download' or 'mic'.
 */
export type IconName = keyof typeof ICONS | (typeof fontIconNames)[number] | (string & {})

/**
 * The names that autocomplete: the short Grid names
 * and the ones in the icon font list of `packages/core/base.css`.
 */
export const iconNames: readonly IconName[] = [...Object.keys(ICONS), ...fontIconNames]

const ICON_GLYPHS: Record<string, string | undefined> = ICONS

export function iconGlyph(name: IconName): string {
  return ICON_GLYPHS[name] ?? name
}
