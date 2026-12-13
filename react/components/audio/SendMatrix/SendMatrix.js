// @exports SendMatrix
function audioSendMeter(level, v, unit, min) {
  var gain = unit === 'percent' ? (v <= 0 ? min : 20 * Math.log(v / 100) / Math.LN10) : v;
  var add = function (x) { return audioClamp(x + gain, min, 0); };
  return Array.isArray(level) ? [add(level[0]), add(level[1])] : add(level);
}

function SendMatrix(p) {
  var t = useT();
  var pct = (p.unit || 'percent') === 'percent', unit = pct ? 'percent' : 'db';
  var knob = p.control === 'knob';
  var lo = pct ? 0 : -60, hi = pct ? 100 : 6, step = pct ? 1 : 0.5;
  var vs = useControlled(p.value, p.defaultValue || {}), value = vs[0];
  var cols = p.columns, rows = p.rows;
  var fmt = function (v) { return pct ? v + '%' : audioDb(v, lo); };
  var mins = cols.map(function (c) { return c.hidden ? '48px' : 'minmax(' + (knob ? 168 : 216) + 'px,1fr)'; });
  var tpl = 'minmax(208px,240px) ' + mins.join(' ');
  var minW = 208 + cols.reduce(function (n, c) { return n + (c.hidden ? 48 : (knob ? 168 : 216)); }, 0);

  function cell(r, c) { return (value[r.id] && value[r.id][c.id]) || { level: 0, on: false }; }
  function patch(r, c, d) {
    var next = Object.assign({}, value), row = Object.assign({}, next[r.id]);
    row[c.id] = Object.assign({}, cell(r, c), d);
    next[r.id] = row;
    vs[1](next);
    if (p.onChange) p.onChange(next);
  }
  function control(label, v, off, onChange, meter) {
    if (knob) return h(Knob, { size: 'sm', layout: 'inline', 'aria-label': label, min: lo, max: hi, step: step, value: v, disabled: off, format: fmt, onChange: onChange });
    return h(Fader, {
      orientation: 'horizontal', unit: unit, label: label, value: v, disabled: off, onChange: onChange, meter: meter,
      meterProps: { thickness: 6, segments: 24, peak: false }
    });
  }
  function head(c) {
    var hid = !!c.hidden;
    var btn = h(IconButton, {
      variant: 'ghost', size: 'sm', icon: hid ? 'visibility' : 'visibility_off', title: t(hid ? 'smx.show' : 'smx.hide', { column: c.label }),
      'aria-label': t(hid ? 'smx.show' : 'smx.hide', { column: c.label }),
      onClick: function () { if (p.onHiddenChange) p.onHiddenChange(c.id, !hid); }
    });
    return h('div', { key: c.id, role: 'columnheader', className: cx('gds-smx-c gds-smx-head', hid && 'is-hidden') },
      c.icon && h(Icon, { name: c.icon }),
      !hid && h('div', { className: 'gds-smx-txt' },
        h('span', { className: 'gds-smx-lab' }, c.label),
        c.description && h('span', { className: 'gds-smx-desc' }, c.description)),
      hid && h('span', { className: 'gds-smx-sr' }, c.label),
      btn);
  }
  var hasMaster = p.master != null;
  var masterLabel = p.masterLabel || t('smx.master');

  return h('div', { className: cx('gds-smx', p.className) },
    h('div', { role: 'table', 'aria-label': p.label, className: 'gds-smx-t', style: { gridTemplateColumns: tpl, minWidth: minW + 'px', '--cols': tpl } },
      h('div', { role: 'row', className: 'gds-smx-r' },
        h('div', { role: 'columnheader', className: 'gds-smx-c gds-smx-corner' }, t('smx.source')),
        cols.map(head)),
      rows.map(function (r) {
        return h('div', { key: r.id, role: 'row', className: cx('gds-smx-r', r.muted && 'is-muted') },
          h('div', { role: 'rowheader', className: 'gds-smx-c gds-smx-rowhead' },
            r.icon && h('span', { className: 'gds-smx-tile', 'aria-hidden': true }, h(Icon, { name: r.icon })),
            h('div', { className: 'gds-smx-txt' },
              h('span', { className: 'gds-smx-lab' }, r.label),
              r.description && h('span', { className: 'gds-smx-desc' }, r.description),
              r.level != null && h(Meter, { value: r.level, orientation: 'horizontal', thickness: 4, segments: 24, peak: false, label: t('strip.level', { name: r.label }), className: 'gds-smx-lvl' })),
            p.rowActions && h('div', { className: 'gds-smx-act' }, p.rowActions(r))),
          cols.map(function (c) {
            if (c.hidden) return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-off-col' });
            var v = cell(r, c), label = t('smx.send', { row: r.label, column: c.label }), off = !v.on || !!r.muted;
            var meter = !knob && r.level != null ? (off ? lo : audioSendMeter(r.level, v.level, unit, -60)) : undefined;
            return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-cell' },
              h('div', { className: cx('gds-smx-ctl', off && 'is-off') },
                control(label, v.level, off, function (n) { patch(r, c, { level: n }); }, meter)),
              h(Toggle, {
                size: 'sm', icon: v.on ? 'volume_up' : 'volume_off', 'aria-label': label, pressed: v.on,
                onChange: function (on) { patch(r, c, { on: on }); }
              }));
          }));
      }),
      hasMaster && h('div', { role: 'row', className: 'gds-smx-r gds-smx-master' },
        h('div', { role: 'rowheader', className: 'gds-smx-c gds-smx-rowhead' }, h('span', { className: 'gds-smx-lab' }, masterLabel)),
        cols.map(function (c) {
          if (c.hidden) return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-off-col' });
          return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-cell' },
            h('div', { className: 'gds-smx-ctl' },
              control(t('smx.masterOf', { column: c.label, master: masterLabel }), p.master[c.id] != null ? p.master[c.id] : 0, false, function (n) {
                var next = Object.assign({}, p.master);
                next[c.id] = n;
                if (p.onMasterChange) p.onMasterChange(next);
              })));
        }))));
}
