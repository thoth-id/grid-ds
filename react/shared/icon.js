// @exports Icon, iconNames
// Short names kept from the first release; any other name is passed to Material Symbols as is.
var ICONS = {
  caret: 'arrow_drop_down', left: 'arrow_left', right: 'arrow_right', check: 'check', calendar: 'calendar_today',
  clock: 'schedule', info: 'info', warning: 'warning', success: 'check_circle', danger: 'error', plus: 'add',
  close: 'close', more: 'more_horiz', search: 'search', user: 'person', home: 'home', folder: 'folder',
  chart: 'bar_chart', inbox: 'inbox', menu: 'menu', settings: 'tune', grip: 'drag_indicator'
};

var iconNames = Object.keys(ICONS).concat([/* @icon-names */]);

function Icon(p) {
  return h('span', { className: cx('gds-icon', p.className), 'aria-hidden': true, style: p.size ? { fontSize: p.size } : undefined }, ICONS[p.name] || p.name);
}
