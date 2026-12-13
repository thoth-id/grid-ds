// @exports QrCode
// QR Code model 2, byte mode, error correction M, versions 1 to 15.
// Per version: [ec codewords per block, blocks in group 1, data codewords each, blocks in group 2, data codewords each]
var PIX_QR_M = [null,
  [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0],
  [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44],
  [30, 1, 50, 4, 51], [22, 6, 36, 2, 37], [22, 8, 37, 1, 38], [24, 4, 40, 5, 41], [24, 5, 41, 5, 42]];

var PIX_QR_ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46],
  [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70]];

function pixUtf8(s) {
  var e = encodeURIComponent(s), out = [];
  for (var i = 0; i < e.length; i++) {
    if (e.charAt(i) === '%') { out.push(parseInt(e.substr(i + 1, 2), 16)); i += 2; }
    else out.push(e.charCodeAt(i));
  }
  return out;
}

function pixGfMul(x, y) {
  var z = 0;
  for (var i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11D);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function pixRsDivisor(degree) {
  var r = [], i, j, root = 1;
  for (i = 0; i < degree; i++) r.push(0);
  r[degree - 1] = 1;
  for (i = 0; i < degree; i++) {
    for (j = 0; j < degree; j++) {
      r[j] = pixGfMul(r[j], root);
      if (j + 1 < degree) r[j] ^= r[j + 1];
    }
    root = pixGfMul(root, 2);
  }
  return r;
}

function pixRsRemainder(data, div) {
  var r = div.map(function () { return 0; });
  data.forEach(function (b) {
    var f = b ^ r.shift();
    r.push(0);
    div.forEach(function (c, i) { r[i] ^= pixGfMul(c, f); });
  });
  return r;
}

function pixQrCodewords(bytes) {
  var ver, info, dataCw, cc;
  for (ver = 1; ver <= 15; ver++) {
    info = PIX_QR_M[ver];
    dataCw = info[1] * info[2] + info[3] * info[4];
    cc = ver < 10 ? 8 : 16;
    if (4 + cc + 8 * bytes.length <= dataCw * 8) break;
  }
  if (ver > 15) throw new Error('QrCode: the value is too long (' + bytes.length + ' bytes, the maximum is 412)');
  var bits = [];
  function put(v, len) { for (var i = len - 1; i >= 0; i--) bits.push((v >>> i) & 1); }
  put(4, 4); put(bytes.length, cc);
  bytes.forEach(function (b) { put(b, 8); });
  put(0, Math.min(4, dataCw * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  for (var pad = 0xEC; bits.length < dataCw * 8; pad ^= 0xEC ^ 0x11) put(pad, 8);
  var data = [];
  for (var i = 0; i < bits.length; i += 8) {
    var v = 0;
    for (var j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    data.push(v);
  }
  var blocks = [], k = 0;
  for (i = 0; i < info[1] + info[3]; i++) {
    var len = i < info[1] ? info[2] : info[4];
    blocks.push(data.slice(k, k + len));
    k += len;
  }
  var div = pixRsDivisor(info[0]);
  var ecc = blocks.map(function (b) { return pixRsRemainder(b, div); });
  var out = [], longest = info[3] ? info[4] : info[2];
  for (i = 0; i < longest; i++) blocks.forEach(function (b) { if (i < b.length) out.push(b[i]); });
  for (i = 0; i < info[0]; i++) ecc.forEach(function (e) { out.push(e[i]); });
  return { version: ver, codewords: out };
}

function pixQrMatrix(text) {
  var cw = pixQrCodewords(pixUtf8(text)), ver = cw.version, size = ver * 4 + 17;
  var m = [], fn = [], x, y, i, j;
  for (y = 0; y < size; y++) {
    m.push([]); fn.push([]);
    for (x = 0; x < size; x++) { m[y].push(0); fn[y].push(false); }
  }
  function setFn(x, y, dark) { m[y][x] = dark ? 1 : 0; fn[y][x] = true; }
  function bit(v, i) { return (v >>> i) & 1; }
  function formatBits(mask) {
    var d = mask, rem = d;
    for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    var bits = ((d << 10) | rem) ^ 0x5412;
    for (i = 0; i <= 5; i++) setFn(8, i, bit(bits, i));
    setFn(8, 7, bit(bits, 6)); setFn(8, 8, bit(bits, 7)); setFn(7, 8, bit(bits, 8));
    for (i = 9; i < 15; i++) setFn(14 - i, 8, bit(bits, i));
    for (i = 0; i < 8; i++) setFn(size - 1 - i, 8, bit(bits, i));
    for (i = 8; i < 15; i++) setFn(8, size - 15 + i, bit(bits, i));
    setFn(8, size - 8, true);
  }
  for (i = 0; i < size; i++) { setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
  [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {
    for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
      var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = c[0] + dx, yy = c[1] + dy;
      if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, d !== 2 && d !== 4);
    }
  });
  var ap = PIX_QR_ALIGN[ver], na = ap.length;
  for (i = 0; i < na; i++) for (j = 0; j < na; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
    for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) setFn(ap[i] + ax, ap[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
  }
  formatBits(0);
  if (ver >= 7) {
    var vr = ver;
    for (i = 0; i < 12; i++) vr = (vr << 1) ^ ((vr >>> 11) * 0x1F25);
    var vbits = (ver << 12) | vr;
    for (i = 0; i < 18; i++) {
      var a = size - 11 + i % 3, b = Math.floor(i / 3);
      setFn(a, b, bit(vbits, i)); setFn(b, a, bit(vbits, i));
    }
  }
  var n = 0;
  for (var right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
      x = right - j;
      y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
      if (!fn[y][x] && n < cw.codewords.length * 8) {
        m[y][x] = bit(cw.codewords[n >>> 3], 7 - (n & 7));
        n++;
      }
    }
  }
  function applyMask(mask) {
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      var inv;
      switch (mask) {
        case 0: inv = (x + y) % 2 === 0; break;
        case 1: inv = y % 2 === 0; break;
        case 2: inv = x % 3 === 0; break;
        case 3: inv = (x + y) % 3 === 0; break;
        case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break;
        case 5: inv = x * y % 2 + x * y % 3 === 0; break;
        case 6: inv = (x * y % 2 + x * y % 3) % 2 === 0; break;
        default: inv = ((x + y) % 2 + x * y % 3) % 2 === 0;
      }
      if (inv && !fn[y][x]) m[y][x] ^= 1;
    }
  }
  function penalty() {
    var p = 0, x, y, run, line, dark = 0;
    function lines(get) {
      for (var a = 0; a < size; a++) {
        run = 1; line = [];
        for (var c = 0; c < size; c++) {
          line.push(get(a, c));
          if (c > 0 && line[c] === line[c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; }
          else run = 1;
        }
        var s = line.join('');
        for (c = 0; c + 11 <= size; c++) {
          var w = s.substr(c, 11);
          if (w === '10111010000' || w === '00001011101') p += 40;
        }
      }
    }
    lines(function (a, c) { return m[a][c]; });
    lines(function (a, c) { return m[c][a]; });
    for (y = 0; y < size; y++) for (x = 0; x < size; x++) {
      dark += m[y][x];
      if (x < size - 1 && y < size - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
    }
    var total = size * size;
    return p + (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  }
  var best = 0, bestScore = Infinity;
  for (var mask = 0; mask < 8; mask++) {
    applyMask(mask); formatBits(mask);
    var score = penalty();
    if (score < bestScore) { best = mask; bestScore = score; }
    applyMask(mask);
  }
  applyMask(best); formatBits(best);
  return m;
}

function pixQrPath(m, quiet) {
  var d = '';
  for (var y = 0; y < m.length; y++) {
    for (var x = 0; x < m.length; x++) {
      if (!m[y][x]) continue;
      var x0 = x;
      while (x + 1 < m.length && m[y][x + 1]) x++;
      d += 'M' + (x0 + quiet) + ' ' + (y + quiet) + 'h' + (x - x0 + 1) + 'v1h-' + (x - x0 + 1) + 'z';
    }
  }
  return d;
}

function QrCode(p) {
  var t = useT();
  var m = React.useMemo(function () {
    try { return p.value ? pixQrMatrix(String(p.value)) : null; } catch (e) { return null; }
  }, [p.value]);
  var size = p.size || 192;
  if (!m) return h('div', { className: cx('gds-qr gds-qr--error', p.className), role: 'alert', style: { width: size, height: size } }, t('pix.qr.error', 'Could not draw the QR code'));
  var n = m.length + 8;
  // Fixed colours on purpose: scanners expect dark modules on a light square, and --gds-ink on --gds-bg would invert in the dark theme.
  return h('svg', {
    className: cx('gds-qr', p.className), role: 'img', 'aria-label': p.label || t('pix.qr.label', 'QR code'),
    width: size, height: size, viewBox: '0 0 ' + n + ' ' + n, shapeRendering: 'crispEdges'
  }, h('rect', { width: n, height: n, fill: '#fff' }), h('path', { d: pixQrPath(m, 4), fill: '#111' }));
}
