import { audioDb, audioSendMeter } from '../../../core/lib/audio';
import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { Fader } from '../Fader/Fader';
import { IconButton } from '../IconButton/IconButton';
import { Knob } from '../Knob/Knob';
import { Meter } from '../Meter/Meter';
import type { MeterValue } from '../Meter/Meter';
import { Toggle } from '../Toggle/Toggle';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';

export interface SendMatrixRow {
  id: string;
  label: string;
  icon?: IconName;
  description?: string;
  level?: MeterValue;
  muted?: boolean;
}

export interface SendMatrixColumn {
  id: string;
  label: string;
  icon?: IconName;
  description?: string;
  hidden?: boolean;
}

export interface SendMatrixCell { level: number; on: boolean }

export type SendMatrixValue = Record<string, Record<string, SendMatrixCell>>;

export interface SendMatrixProps {
  rows: SendMatrixRow[];
  columns: SendMatrixColumn[];
  value?: SendMatrixValue;
  defaultValue?: SendMatrixValue;
  onChange?: (next: SendMatrixValue) => void;
  control?: 'fader' | 'knob';
  unit?: 'db' | 'percent';
  master?: Record<string, number>;
  onMasterChange?: (next: Record<string, number>) => void;
  masterLabel?: string;
  onHiddenChange?: (columnId: string, hidden: boolean) => void;
  rowActions?: (row: SendMatrixRow) => ReactNode;
  label: string;
  className?: string;
}

function SendMatrix(p: SendMatrixProps): ReactElement {
  const t = useT();
  const pct = (p.unit || 'percent') === 'percent', unit = pct ? 'percent' : 'db';
  const knob = p.control === 'knob';
  const lo = pct ? 0 : -60, hi = pct ? 100 : 6, step = pct ? 1 : 0.5;
  const [value, setValue] = useControlled<SendMatrixValue>(p.value, p.defaultValue || {});
  const cols = p.columns, rows = p.rows;
  const fmt = (v: number) => pct ? v + '%' : audioDb(v, lo);
  const mins = cols.map((c) => c.hidden ? '48px' : 'minmax(' + (knob ? 168 : 216) + 'px,1fr)');
  const tpl = 'minmax(208px,240px) ' + mins.join(' ');
  const minW = 208 + cols.reduce((n, c) => n + (c.hidden ? 48 : (knob ? 168 : 216)), 0);

  function cell(r: SendMatrixRow, c: SendMatrixColumn): SendMatrixCell { return (value[r.id] && value[r.id][c.id]) || { level: 0, on: false }; }
  function patch(r: SendMatrixRow, c: SendMatrixColumn, d: Partial<SendMatrixCell>) {
    const next = { ...value }, row = { ...next[r.id] };
    row[c.id] = { ...cell(r, c), ...d };
    next[r.id] = row;
    setValue(next);
    if (p.onChange) p.onChange(next);
  }
  function control(label: string, v: number, off: boolean, onChange: (v: number) => void, meter?: MeterValue) {
    if (knob) return h(Knob, { size: 'sm', layout: 'inline', 'aria-label': label, min: lo, max: hi, step: step, value: v, disabled: off, format: fmt, onChange: onChange });
    return h(Fader, {
      orientation: 'horizontal', unit: unit, label: label, value: v, disabled: off, onChange: onChange, meter: meter,
      meterProps: { thickness: 6, segments: 24, peak: false }
    });
  }
  function head(c: SendMatrixColumn) {
    const hid = !!c.hidden;
    const btn = h(IconButton, {
      variant: 'ghost', size: 'sm', icon: hid ? 'visibility' : 'visibility_off', title: t(hid ? 'smx.show' : 'smx.hide', { column: c.label }),
      'aria-label': t(hid ? 'smx.show' : 'smx.hide', { column: c.label }),
      onClick: () => { if (p.onHiddenChange) p.onHiddenChange(c.id, !hid); }
    });
    return h('div', { key: c.id, role: 'columnheader', className: cx('gds-smx-c gds-smx-head', hid && 'is-hidden') },
      c.icon && h(Icon, { name: c.icon }),
      !hid && h('div', { className: 'gds-smx-txt' },
        h('span', { className: 'gds-smx-lab' }, c.label),
        c.description && h('span', { className: 'gds-smx-desc' }, c.description)),
      hid && h('span', { className: 'gds-smx-sr' }, c.label),
      btn);
  }
  const master = p.master;
  const masterLabel = p.masterLabel || t('smx.master');

  const tableStyle: CSSProperties & Record<`--${string}`, string | number> = { gridTemplateColumns: tpl, minWidth: minW + 'px', '--cols': tpl };
  return h('div', { className: cx('gds-smx', p.className) },
    h('div', { role: 'table', 'aria-label': p.label, className: 'gds-smx-t', style: tableStyle },
      h('div', { role: 'row', className: 'gds-smx-r' },
        h('div', { role: 'columnheader', className: 'gds-smx-c gds-smx-corner' }, t('smx.source')),
        cols.map(head)),
      rows.map((r) => {
        return h('div', { key: r.id, role: 'row', className: cx('gds-smx-r', r.muted && 'is-muted') },
          h('div', { role: 'rowheader', className: 'gds-smx-c gds-smx-rowhead' },
            r.icon && h('span', { className: 'gds-smx-tile', 'aria-hidden': true }, h(Icon, { name: r.icon })),
            h('div', { className: 'gds-smx-txt' },
              h('span', { className: 'gds-smx-lab' }, r.label),
              r.description && h('span', { className: 'gds-smx-desc' }, r.description),
              r.level != null && h(Meter, { value: r.level, orientation: 'horizontal', thickness: 4, segments: 24, peak: false, label: t('strip.level', { name: r.label }), className: 'gds-smx-lvl' })),
            p.rowActions && h('div', { className: 'gds-smx-act' }, p.rowActions(r))),
          cols.map((c) => {
            if (c.hidden) return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-off-col' });
            const v = cell(r, c), label = t('smx.send', { row: r.label, column: c.label }), off = !v.on || !!r.muted;
            const meter = !knob && r.level != null ? (off ? lo : audioSendMeter(r.level, v.level, unit, -60) as MeterValue) : undefined;
            return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-cell' },
              h('div', { className: cx('gds-smx-ctl', off && 'is-off') },
                control(label, v.level, off, (n) => { patch(r, c, { level: n }); }, meter)),
              h(Toggle, {
                size: 'sm', icon: v.on ? 'volume_up' : 'volume_off', 'aria-label': label, pressed: v.on,
                onChange: (on) => { patch(r, c, { on: on }); }
              }));
          }));
      }),
      master != null && h('div', { role: 'row', className: 'gds-smx-r gds-smx-master' },
        h('div', { role: 'rowheader', className: 'gds-smx-c gds-smx-rowhead' }, h('span', { className: 'gds-smx-lab' }, masterLabel)),
        cols.map((c) => {
          if (c.hidden) return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-off-col' });
          return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-cell' },
            h('div', { className: 'gds-smx-ctl' },
              control(t('smx.masterOf', { column: c.label, master: masterLabel }), master[c.id] != null ? master[c.id] : 0, false, (n) => {
                const next = { ...master };
                next[c.id] = n;
                if (p.onMasterChange) p.onMasterChange(next);
              })));
        }))));
}

export { SendMatrix };
