import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { IconButton } from '../IconButton/IconButton';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useState } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface BannerProps {
  tone?: 'neutral' | 'info' | 'warning' | 'danger';
  title?: ReactNode;
  icon?: IconName;
  action?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  sticky?: boolean;
  className?: string;
  children?: ReactNode;
}

const BANNER_ICON: Record<NonNullable<BannerProps['tone']>, IconName> = { neutral: 'info', info: 'info', warning: 'warning', danger: 'danger' };

function Banner(p: BannerProps): ReactElement | null {
  const t = useT();
  const [hidden, setHidden] = useState(false);
  const tone = p.tone || 'neutral';
  if (hidden) return null;
  return h('div', { role: tone === 'danger' || tone === 'warning' ? 'alert' : 'status', className: cx('gds-banner', 'gds-banner--' + tone, p.sticky && 'is-sticky', p.className) },
    h(Icon, { name: p.icon || BANNER_ICON[tone] }),
    h('div', { className: 'gds-banner-text' }, p.title && h('strong', { className: 'gds-banner-title' }, p.title), p.children),
    p.action && h('div', { className: 'gds-banner-action' }, p.action),
    p.dismissible && h(IconButton, {
      icon: 'close', variant: 'ghost', size: 'sm', 'aria-label': t('extras.banner.dismiss', 'Dismiss'),
      onClick: function () { setHidden(true); if (p.onDismiss) p.onDismiss(); }
    }));
}

export { Banner };
