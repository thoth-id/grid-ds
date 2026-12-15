import type { IconName } from '../../../core/lib/icons';
import { cx, norm } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useEffect, useId, useRef, useState } from '../../shared/react';
import type { ChangeEvent, KeyboardEvent, PointerEvent, ReactElement } from 'react';

export interface CommandItem { label: string; onSelect?: () => void; icon?: IconName; shortcut?: string; keywords?: string; disabled?: boolean }
export interface CommandProps { groups: { label?: string; items: CommandItem[] }[]; placeholder?: string; emptyText?: string; label?: string; onSelect?: (item: CommandItem) => void; defaultQuery?: string; autoFocus?: boolean; className?: string }
export interface CommandDialogProps extends CommandProps { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; hotkey?: string }

function Command(p: CommandProps & { onClose?: () => void }): ReactElement {
  const t = useT();
  const auto = useId();
  const [query, setQuery] = useState(p.defaultQuery || '');
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  const q = norm(query.trim()), flat: CommandItem[] = [];
  const groups = (p.groups || []).map(function (g) {
    const items = g.items.filter(function (it) { return !q || norm(it.label + ' ' + (it.keywords || '')).indexOf(q) >= 0; });
    return { label: g.label, items: items.map(function (it) { flat.push(it); return { it: it, i: flat.length - 1 }; }) };
  }).filter(function (g) { return g.items.length; });

  useEffect(function () { if (p.autoFocus && input.current) input.current.focus({ preventScroll: true }); }, []);
  useEffect(function () {
    const l = list.current, el = l && l.querySelector<HTMLElement>('[data-i="' + active + '"]');
    if (!l || !el) return;
    if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
  }, [active]);

  function run(it: CommandItem | undefined) { if (!it || it.disabled) return; if (it.onSelect) it.onSelect(); if (p.onSelect) p.onSelect(it); }
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(active + 1, flat.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(flat[active]); }
    else if (e.key === 'Escape' && p.onClose) { e.preventDefault(); p.onClose(); }
  }

  return h('div', { className: cx('gds-command', p.className) },
    h('div', { className: 'gds-command-search' },
      h(Icon, { name: 'search' }),
      h('input', {
        ref: input, className: 'gds-command-input', role: 'combobox', 'aria-expanded': true,
        'aria-controls': auto + 'l', 'aria-activedescendant': flat[active] ? auto + 'o' + active : undefined,
        'aria-label': p.label || t('command.search'), placeholder: p.placeholder || t('command.placeholder'),
        value: query, onChange: function (e: ChangeEvent<HTMLInputElement>) { setQuery(e.target.value); setActive(0); }, onKeyDown: onKey
      })),
    h('div', { id: auto + 'l', role: 'listbox', ref: list, className: 'gds-command-list', 'aria-label': p.label || t('command.list') },
      groups.length ? groups.map(function (g, gi) {
        return h('div', { key: gi, role: 'group', 'aria-label': g.label, className: 'gds-command-group' },
          g.label && h('div', { className: 'gds-menu-label', 'aria-hidden': true }, g.label),
          g.items.map(function (x) {
            return h('div', {
              key: x.i, id: auto + 'o' + x.i, 'data-i': x.i, role: 'option',
              'aria-selected': x.i === active, 'aria-disabled': x.it.disabled || undefined,
              className: cx('gds-menu-item', x.i === active && 'is-active'),
              onPointerMove: function () { setActive(x.i); },
              onClick: function () { run(x.it); }
            },
              x.it.icon && h(Icon, { name: x.it.icon }),
              h('span', { className: 'gds-menu-text' }, x.it.label),
              x.it.shortcut && h('kbd', { className: 'gds-menu-kbd' }, x.it.shortcut));
          }));
      }) : h('div', { className: 'gds-command-empty' }, p.emptyText || t('command.empty'))));
}

function CommandDialog(p: CommandDialogProps): ReactElement | null {
  const t = useT();
  const [open, setOpenRaw] = useControlled(p.open, !!p.defaultOpen);
  function setOpen(v: boolean) { setOpenRaw(v); if (p.onOpenChange) p.onOpenChange(v); }
  useEffect(function () {
    if (!p.hotkey) return;
    function onKey(e: globalThis.KeyboardEvent) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === p.hotkey) { e.preventDefault(); setOpen(!open); } }
    document.addEventListener('keydown', onKey);
    return function () { document.removeEventListener('keydown', onKey); };
  }, [open, p.hotkey]);
  if (!open) return null;
  return h('div', { className: 'gds-overlay gds-overlay--top', onPointerDown: function (e: PointerEvent<HTMLDivElement>) { if (e.target === e.currentTarget) setOpen(false); } },
    h('div', { role: 'dialog', 'aria-modal': true, 'aria-label': p.label || t('command.dialog'), className: 'gds-dialog gds-command-dialog' },
      h(Command, {
        ...p,
        autoFocus: true,
        onClose: function () { setOpen(false); },
        onSelect: function (it) { setOpen(false); if (p.onSelect) p.onSelect(it); }
      })));
}

export { Command, CommandDialog };
