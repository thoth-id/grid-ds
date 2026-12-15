import { iconGlyph } from '../../core/lib/icons';
import type { IconName } from '../../core/lib/icons';
import { cx } from '../../core/lib/utils';
import { h } from './react';
import type { ReactElement } from 'react';

export interface IconProps {
  name: IconName;
  /** Font size in px. Default 16 */
  size?: number;
  className?: string;
}

/** A Material Symbols Sharp glyph. Hidden from assistive tech: put a label on the control around it. */
function Icon(p: IconProps): ReactElement {
  return h('span', { className: cx('gds-icon', p.className), 'aria-hidden': true, style: p.size ? { fontSize: p.size } : undefined }, iconGlyph(p.name));
}

export { Icon };
