function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }

function omit(o, keys) { var r = {}; for (var k in o) { if (keys.indexOf(k) < 0) r[k] = o[k]; } return r; }

function pad(n) { return (n < 10 ? '0' : '') + n; }

function toISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

function fromISO(s) { if (!s) return null; var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }

function sameDay(a, b) { return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }

function addMonths(d, n) {
  var x = new Date(d.getFullYear(), d.getMonth() + n, 1);
  var last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
  return new Date(x.getFullYear(), x.getMonth(), Math.min(d.getDate(), last));
}

function clamp(n) { return Math.max(0, Math.min(1, n)); }

function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
