function audioClamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

function audioSnap(v, lo, hi, step) {
  var r = Math.round((v - lo) / step) * step + lo;
  return audioClamp(Math.round(r * 10000) / 10000, lo, hi);
}

function audioDb(v, min) {
  if (v <= min) return '-inf';
  return (Math.abs(v) < 0.05 ? '0.0' : (v > 0 ? '+' : '') + v.toFixed(1)) + ' dB';
}

function audioKey(e, v, lo, hi, step) {
  var k = e.key, n;
  if (k === 'ArrowUp' || k === 'ArrowRight') n = v + step;
  else if (k === 'ArrowDown' || k === 'ArrowLeft') n = v - step;
  else if (k === 'PageUp') n = v + step * 10;
  else if (k === 'PageDown') n = v - step * 10;
  else if (k === 'Home') n = lo;
  else if (k === 'End') n = hi;
  else return null;
  return audioClamp(n, lo, hi);
}

function audioPan(v, t) { return v === 0 ? t('audio.center') : t(v < 0 ? 'audio.left' : 'audio.right') + Math.abs(v); }

function audioTime(t, ms, total) {
  t = Math.max(0, t || 0);
  var m = Math.floor(t / 60), sec = t - m * 60, hr = 0, s;
  if ((total != null ? total : t) >= 3600) { hr = Math.floor(m / 60); m -= hr * 60; }
  s = (hr ? hr + ':' + pad(m) : pad(m)) + ':' + (ms ? pad(Math.floor(sec)) + '.' + String(Math.floor((sec % 1) * 1000 + 1e-6)).padStart(3, '0') : pad(Math.floor(sec + 1e-6)));
  return s;
}
