import { cx } from '../../../core/lib/utils';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useState } from '../../shared/react';
import type { ReactElement } from 'react';

export interface AvatarProps { name?: string; src?: string; size?: 'sm' | 'md' | 'lg'; className?: string }

function Avatar(p: AvatarProps): ReactElement {
  const t = useT();
  const fs = useState(false), failed = fs[0], setFailed = fs[1];
  const initials = (p.name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (s) { return s.charAt(0); }).join('').toUpperCase();
  return h('span', { className: cx('gds-avatar', 'gds-avatar--' + (p.size || 'md'), p.className), role: 'img', 'aria-label': p.name || t('avatar.label') },
    p.src && !failed ? h('img', { src: p.src, alt: '', onError: function () { setFailed(true); } }) : (initials || h(Icon, { name: 'user' })));
}

export { Avatar };
