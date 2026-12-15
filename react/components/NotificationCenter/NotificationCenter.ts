import type { IconName } from '../../../core/lib/icons';
import { NOTIFY_KEYS, notifyAgo, notifyDate, notifyGroups } from '../../../core/lib/dates';
import { notifyPlural } from '../../../core/lib/i18n';
import { cx } from '../../../core/lib/utils';
import { Button } from '../Button/Button';
import { EmptyState } from '../EmptyState/EmptyState';
import { NotificationBell } from '../NotificationBell/NotificationBell';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { Sheet } from '../Sheet/Sheet';
import { Spinner } from '../Spinner/Spinner';
import { useControlled, useDismiss } from '../../shared/hooks';
import { useLocale, useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useEffect, useId, useRef, useState } from '../../shared/react';
import type { Tone } from '../../shared/types';
import type { KeyboardEvent, ReactElement, ReactNode } from 'react';
import type { BottomSheetProps } from '../BottomSheet/BottomSheet';

export type NotificationId = string | number;

export interface NotificationItem {
  id: NotificationId;
  title: ReactNode;
  body?: ReactNode;
  time?: Date | string | number;
  icon?: IconName;
  tone?: Exclude<Tone, 'neutral'>;
  read?: boolean;
}
export interface NotificationCenterProps {
  items: NotificationItem[];
  onRead?: (id: NotificationId) => void;
  onUnread?: (id: NotificationId) => void;
  onReadAll?: () => void;
  onOpen?: (item: NotificationItem) => void;
  onLoadMore?: () => void;
  infinite?: boolean;
  loading?: boolean;
  filter?: 'all' | 'unread';
  defaultFilter?: 'all' | 'unread';
  onFilterChange?: (filter: 'all' | 'unread') => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnOpen?: boolean;
  unreadCount?: number;
  label?: string;
  locale?: string;
  now?: Date | number;
  align?: 'start' | 'end';
  width?: number | string;
  className?: string;
}

function notifyNarrow(): boolean {
  const mq = useRef<MediaQueryList | null>(null);
  if (!mq.current && typeof window !== 'undefined' && window.matchMedia) mq.current = window.matchMedia('(max-width: 639px)');
  const rerender = useState(0)[1];
  useEffect(function () {
    const q = mq.current;
    if (!q) return;
    function on() { rerender(function (n) { return n + 1; }); }
    q.addEventListener('change', on);
    return function () { q.removeEventListener('change', on); };
  }, []);
  return !!mq.current && mq.current.matches;
}

function NotificationCenter(p: NotificationCenterProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale);
  const items = p.items || [];
  const [open, setOpenRaw] = useControlled(p.open, !!p.defaultOpen);
  const [filter, setFilterRaw] = useControlled<'all' | 'unread'>(p.filter, p.defaultFilter || 'all');
  const [activeId, setActiveId] = useState<NotificationId | null>(null);
  const [live, setLive] = useState('');
  const narrow = notifyNarrow();
  const wrap = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), sentinel = useRef<HTMLDivElement>(null);
  const known = useRef<NotificationId[] | null>(null), refocus = useRef<{ id: NotificationId | null; i: number } | null>(null), keepTimer = useRef(0), backToBell = useRef(false), auto = useId();
  const now = p.now != null ? new Date(p.now) : new Date();
  const unread = p.unreadCount != null ? p.unreadCount : items.filter(function (it) { return !it.read; }).length;
  const shown = filter === 'unread' ? items.filter(function (it) { return !it.read; }) : items;
  const tabId = shown.some(function (it) { return it.id === activeId; }) ? activeId : shown[0] && shown[0].id;
  const title = p.label || t('notify.title', 'Notifications');
  const grid: Window & { Grid?: { BottomSheet?: (props: BottomSheetProps) => ReactElement } } | null = typeof window !== 'undefined' ? window : null;
  const Mobile = narrow && grid && grid.Grid && grid.Grid.BottomSheet;

  function setOpen(v: boolean, returnFocus: boolean) {
    setOpenRaw(v);
    if (!v && returnFocus) backToBell.current = true;
    if (!v) setLive('');
    if (p.onOpenChange) p.onOpenChange(v);
  }
  function setFilter(v: string) { if (v !== 'all' && v !== 'unread') return; setFilterRaw(v); if (p.onFilterChange) p.onFilterChange(v); }
  function keep(id: NotificationId | null, i: number) {
    refocus.current = { id: id, i: i };
    clearTimeout(keepTimer.current);
    keepTimer.current = setTimeout(function () { refocus.current = null; }, 300);
  }
  useEffect(function () { return function () { clearTimeout(keepTimer.current); }; }, []);

  useDismiss(wrap, open && !narrow, function () { setOpen(false, false); });

  useEffect(function () {
    if (!open && backToBell.current) {
      backToBell.current = false;
      const b = wrap.current && wrap.current.querySelector<HTMLElement>('.gds-nc-bell');
      if (b) b.focus();
    }
  }, [open]);

  useEffect(function () {
    if (!open || narrow || !box.current) return;
    (box.current.querySelector<HTMLElement>('.gds-nc-main') || box.current).focus({ preventScroll: true });
  }, [open, narrow]);

  useEffect(function () {
    const ids = items.map(function (it) { return it.id; });
    const prev = known.current;
    if (prev && open) {
      const fresh = ids.filter(function (id) { return prev.indexOf(id) < 0; }).length;
      if (fresh) setLive(notifyPlural(t, 'notify.new', fresh, '1 new notification', '{n} new notifications'));
    }
    known.current = ids;
    const r = refocus.current;
    if (r && open && box.current) {
      refocus.current = null;
      let el: HTMLElement | null = null;
      if (r.id != null) {
        for (const b of box.current.querySelectorAll<HTMLElement>('.gds-nc-toggle')) { if (b.dataset.id === String(r.id)) el = b; }
      }
      if (!el) {
        const m = box.current.querySelectorAll<HTMLElement>('.gds-nc-main');
        el = m[Math.min(r.i, m.length - 1)] || box.current.querySelector<HTMLElement>('.gds-seg-item[aria-checked=true]');
      }
      if (el) el.focus({ preventScroll: true });
    }
  }, [p.items]);

  useEffect(function () {
    const more = p.onLoadMore;
    if (!open || !p.infinite || !more || p.loading || !sentinel.current || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) more(); });
    io.observe(sentinel.current);
    return function () { io.disconnect(); };
  }, [open, p.infinite, p.onLoadMore, p.loading, shown.length]);

  function openItem(it: NotificationItem) {
    if (p.onOpen) p.onOpen(it);
    if (p.closeOnOpen !== false) setOpen(false, true);
  }
  function toggle(it: NotificationItem, i: number) {
    keep(it.id, i);
    if (it.read) { if (p.onUnread) p.onUnread(it.id); }
    else if (p.onRead) p.onRead(it.id);
  }
  function markAll() { keep(null, 0); if (p.onReadAll) p.onReadAll(); }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (NOTIFY_KEYS.indexOf(e.key) < 0 || !box.current) return;
    const tg = e.target as HTMLElement;
    const li = tg.closest('.gds-nc-item');
    if (!li) return;
    const mains = Array.from(box.current.querySelectorAll<HTMLElement>('.gds-nc-main'));
    const main = li.querySelector('.gds-nc-main');
    const i = mains.findIndex(function (m) { return m === main; });
    let to: HTMLElement | null = null;
    if (e.key === 'ArrowDown') to = mains[Math.min(i + 1, mains.length - 1)];
    else if (e.key === 'ArrowUp') to = mains[Math.max(i - 1, 0)];
    else if (e.key === 'Home') to = mains[0];
    else if (e.key === 'End') to = mains[mains.length - 1];
    else if (e.key === 'ArrowRight' && tg.classList.contains('gds-nc-main')) to = li.querySelector<HTMLElement>('.gds-nc-toggle');
    else if (e.key === 'ArrowLeft' && tg.classList.contains('gds-nc-toggle')) to = li.querySelector<HTMLElement>('.gds-nc-main');
    if (!to) return;
    e.preventDefault();
    to.focus();
  }

  function row(it: NotificationItem, i: number, first: boolean) {
    const d = notifyDate(it.time), tab = it.id === tabId ? 0 : -1;
    return h('li', { key: it.id, className: cx('gds-nc-item', !it.read && 'is-unread', it.tone && 'is-' + it.tone) },
      h('button', {
        type: 'button', className: 'gds-nc-main', tabIndex: tab, 'data-autofocus': first ? true : undefined,
        onFocus: function () { setActiveId(it.id); }, onClick: function () { openItem(it); }
      },
        h('span', { className: 'gds-nc-icon', 'aria-hidden': true }, h(Icon, { name: it.icon || 'notifications', size: 18 })),
        h('span', { className: 'gds-nc-text' },
          h('span', { className: 'gds-nc-name' }, !it.read && h('span', { className: 'gds-sr' }, t('notify.unreadItem', 'Unread') + ': '), it.title),
          it.body && h('span', { className: 'gds-nc-desc' }, it.body),
          d && h('time', { className: 'gds-nc-time', dateTime: d.toISOString(), title: d.toLocaleString(locale) }, notifyAgo(d, now, locale))),
        !it.read && h('span', { className: 'gds-nc-dot', 'aria-hidden': true })),
      h('button', {
        type: 'button', className: 'gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon gds-nc-toggle', tabIndex: tab, 'data-id': it.id,
        'aria-label': it.read ? t('notify.markUnread', 'Mark as unread') : t('notify.markRead', 'Mark as read'),
        title: it.read ? t('notify.markUnread', 'Mark as unread') : t('notify.markRead', 'Mark as read'),
        onClick: function () { toggle(it, i); }
      }, h(Icon, { name: it.read ? 'mail' : 'done' })));
  }

  function content(kind: 'pop' | 'mob' | 'sheet') {
    const groups = notifyGroups(shown, now, locale, t);
    let idx = 0;
    return h('div', { ref: box, className: cx('gds-nc', 'is-' + kind), tabIndex: -1, onKeyDown: onKey },
      h('div', { className: 'gds-nc-top' },
        h('div', { className: 'gds-nc-head' },
          kind === 'pop' && h('h2', { className: 'gds-nc-h' }, title),
          h('span', { className: 'gds-nc-count' }, notifyPlural(t, 'notify.unread', unread, '1 unread', '{n} unread')),
          h(Button, { variant: 'ghost', size: 'sm', icon: 'done_all', className: 'gds-nc-all', disabled: unread === 0, onClick: markAll }, t('notify.markAll', 'Mark all as read'))),
        h('div', { className: 'gds-nc-filter' },
          h(SegmentedControl, {
            label: t('notify.filter.label', 'Filter notifications'), value: filter, onChange: setFilter,
            items: [{ value: 'all', label: t('notify.filter.all', 'All') }, { value: 'unread', label: t('notify.filter.unread', 'Unread') }]
          }))),
      h('div', { className: 'gds-nc-scroll gds-scroll', 'aria-busy': p.loading || undefined },
        shown.length === 0 && !p.loading && h(EmptyState, filter === 'unread'
          ? { className: 'gds-nc-empty', icon: 'notifications', title: t('notify.emptyUnread.title', 'No unread notifications'), description: t('notify.emptyUnread.desc', 'Switch to All to see earlier ones.') }
          : { className: 'gds-nc-empty', icon: 'notifications', title: t('notify.empty.title', 'You are all caught up'), description: t('notify.empty.desc', 'New notifications will show up here.') }),
        groups.map(function (g, gi) {
          const hid = auto + 'g' + gi;
          return h('section', { key: g.key || 'none', className: 'gds-nc-group', 'aria-labelledby': g.label ? hid : undefined, 'aria-label': g.label ? undefined : title },
            g.label && h('h3', { id: hid, className: 'gds-nc-day' }, g.label),
            h('ul', { className: 'gds-nc-list' }, g.items.map(function (it) { const n = idx++; return row(it, n, n === 0); })));
        }),
        p.loading && h('div', { className: 'gds-nc-loading' }, h(Spinner, { size: 'sm', label: null }), h('span', null, t('notify.loading', 'Loading notifications'))),
        p.onLoadMore && !p.loading && (p.infinite
          ? h('div', { ref: sentinel, className: 'gds-nc-sentinel', 'aria-hidden': true })
          : h('div', { className: 'gds-nc-more' }, h(Button, { variant: 'ghost', size: 'sm', onClick: p.onLoadMore }, t('notify.loadMore', 'Load more'))))));
  }

  const bell = h(NotificationBell, {
    count: unread, onClick: function () { setOpen(!open, false); }, 'aria-expanded': open, 'aria-haspopup': 'dialog', 'aria-controls': open && !narrow ? auto : undefined
  });
  let layer: ReactElement | null = null;
  if (open && !narrow) {
    layer = h('div', {
      id: auto, role: 'dialog', 'aria-label': title, className: 'gds-pop gds-popover gds-nc-pop' + (p.align === 'start' ? '' : ' is-end'), style: p.width ? { width: p.width } : undefined,
      onKeyDown: function (e: KeyboardEvent<HTMLDivElement>) { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false, true); } }
    }, content('pop'));
  } else if (open && Mobile) {
    layer = h(Mobile, { open: true, title: title, snapPoints: ['85%'], onOpenChange: function (v: boolean) { setOpen(v, true); } }, content('mob'));
  } else if (open) {
    layer = h(Sheet, { open: true, side: 'right', title: title, onOpenChange: function (v: boolean) { setOpen(v, true); } }, content('sheet'));
  }

  return h('div', { className: cx('gds-pop-wrap gds-inline gds-nc-wrap', p.className), ref: wrap },
    bell,
    h('div', { className: 'gds-sr', role: 'status', 'aria-live': 'polite' }, live),
    layer);
}

export { NotificationCenter };
