import type { IconName } from '../../core/lib/icons';
import type { Tone } from './types';

const ALERT_ICON: Record<Tone, IconName> = { neutral: 'info', info: 'info', success: 'success', warning: 'warning', danger: 'danger' };

export { ALERT_ICON };
