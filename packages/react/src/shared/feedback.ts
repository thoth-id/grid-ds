import type { IconName } from '../../../core/src/icons'
import type { Tone } from './types'

const ALERT_ICON: Record<Tone, IconName> = {
  danger: 'danger',
  info: 'info',
  neutral: 'info',
  success: 'success',
  warning: 'warning'
}

export { ALERT_ICON }
