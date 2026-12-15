import { cx } from '../../../core/lib/utils';
import type { IconName } from '../../../core/lib/icons';
import { Button } from '../Button/Button';
import type { RowId } from '../Table/Table';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useState } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface TimelineItem {
  id?: RowId;
  title: ReactNode;
  description?: ReactNode;
  time?: string;
  dateTime?: string;
  icon?: IconName;
  status?: 'success' | 'warning' | 'danger' | 'current';
}
export interface TimelineProps {
  items: TimelineItem[];
  label?: string;
  compact?: boolean;
  limit?: number;
  className?: string;
}

function Timeline(p: TimelineProps): ReactElement {
  const t = useT();
  const items = p.items || [];
  const es = useState(false), expanded = es[0], setExpanded = es[1];
  const cut = p.limit && items.length > p.limit && !expanded;
  const shown = cut ? items.slice(0, p.limit) : items;
  const label = { success: t('extras.timeline.status.success', 'Completed'), warning: t('extras.timeline.status.warning', 'Needs attention'), danger: t('extras.timeline.status.danger', 'Failed'), current: t('extras.timeline.status.current', 'Current') };
  return h('div', { className: cx('gds-tl', p.compact && 'is-compact', p.className) },
    h('ol', { className: 'gds-tl-list', 'aria-label': p.label }, shown.map(function (it, i) {
      return h('li', { key: it.id == null ? i : it.id, className: cx('gds-tl-item', it.status && 'is-' + it.status) },
        h('span', { className: 'gds-tl-mark', 'aria-hidden': true }, it.icon && h(Icon, { name: it.icon, size: 12 })),
        h('div', { className: 'gds-tl-body' },
          h('div', { className: 'gds-tl-head' },
            h('strong', { className: 'gds-tl-title' }, it.title),
            it.status && label[it.status] && h('span', { className: 'gds-sr' }, ' (' + label[it.status] + ')'),
            it.time && h('time', { className: 'gds-tl-time', dateTime: it.dateTime }, it.time)),
          it.description && h('div', { className: 'gds-tl-desc' }, it.description)));
    })),
    p.limit && items.length > p.limit && h(Button, {
      variant: 'ghost', size: 'sm', className: 'gds-tl-more', 'aria-expanded': expanded,
      onClick: function () { setExpanded(!expanded); }
    }, expanded ? t('extras.timeline.showLess', 'Show less') : t('extras.timeline.showMore', 'Show more')));
}

export { Timeline };
