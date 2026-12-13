var ALERT_ICON = { neutral: 'info', info: 'info', success: 'success', warning: 'warning', danger: 'danger' };

function notifyPlural(t, key, n, one, other) {
  return gridFmt(n === 1 ? t(key + '.one', one) : t(key, other), { n: n });
}
