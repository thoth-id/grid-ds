// @exports Stat
var STAT_ICON = { up: 'arrow_upward', down: 'arrow_downward', flat: 'remove' };

function Stat(p) {
  var t = useT();
  var trend = p.trend || 'flat', good = p.good || 'up';
  var tone = p.tone || (trend === 'flat' ? 'neutral' : trend === good ? 'success' : 'danger');
  var dir = trend === 'up' ? t('extras.stat.up', 'Up') : trend === 'down' ? t('extras.stat.down', 'Down') : t('extras.stat.flat', 'No change');
  return h('div', { className: cx('gds-card gds-stat', p.className) },
    h('p', { className: 'gds-stat-label' }, p.label),
    h('div', { className: 'gds-stat-value' }, p.value),
    (p.delta || p.caption) && h('div', { className: 'gds-stat-meta' },
      p.delta && h(Badge, { tone: tone }, h(Icon, { name: STAT_ICON[trend], size: 12 }), h('span', { className: 'gds-sr' }, dir + ' '), p.delta),
      p.caption && h('span', { className: 'gds-stat-caption' }, p.caption)),
    p.sparkline && h('div', { className: 'gds-stat-spark' }, p.sparkline));
}
