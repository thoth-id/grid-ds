// QR Code model 2, byte mode, error correction M, versions 1 to 15.
// Per version: [ec codewords per block, blocks in group 1, data codewords each, blocks in group 2, data codewords each]
const QR_M: number[][] = [[],
  [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0],
  [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44],
  [30, 1, 50, 4, 51], [22, 6, 36, 2, 37], [22, 8, 37, 1, 38], [24, 4, 40, 5, 41], [24, 5, 41, 5, 42]];

const QR_ALIGN: number[][] = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46],
  [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70]];

function qrUtf8(s: string): number[] {
  const e = encodeURIComponent(s), out: number[] = [];
  for (let i = 0; i < e.length; i++) {
    if (e.charAt(i) === '%') { out.push(parseInt(e.substr(i + 1, 2), 16)); i += 2; }
    else out.push(e.charCodeAt(i));
  }
  return out;
}

function qrGfMul(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11D);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function qrRsDivisor(degree: number): number[] {
  const r: number[] = [];
  let root = 1;
  for (let i = 0; i < degree; i++) r.push(0);
  r[degree - 1] = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      r[j] = qrGfMul(r[j], root);
      if (j + 1 < degree) r[j] ^= r[j + 1];
    }
    root = qrGfMul(root, 2);
  }
  return r;
}

function qrRsRemainder(data: number[], div: number[]): number[] {
  const r = div.map(() => 0);
  data.forEach((b) => {
    const f = b ^ r.shift()!;
    r.push(0);
    div.forEach((c, i) => { r[i] ^= qrGfMul(c, f); });
  });
  return r;
}

function qrCodewords(bytes: number[]): { version: number; codewords: number[] } {
  let ver = 1, info = QR_M[1], dataCw = 0, cc = 8;
  for (ver = 1; ver <= 15; ver++) {
    info = QR_M[ver];
    dataCw = info[1] * info[2] + info[3] * info[4];
    cc = ver < 10 ? 8 : 16;
    if (4 + cc + 8 * bytes.length <= dataCw * 8) break;
  }
  if (ver > 15) throw new Error('QrCode: the value is too long (' + bytes.length + ' bytes, the maximum is 412)');
  const bits: number[] = [];
  function put(v: number, len: number): void { for (let i = len - 1; i >= 0; i--) bits.push((v >>> i) & 1); }
  put(4, 4); put(bytes.length, cc);
  bytes.forEach((b) => { put(b, 8); });
  put(0, Math.min(4, dataCw * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let pad = 0xEC; bits.length < dataCw * 8; pad ^= 0xEC ^ 0x11) put(pad, 8);
  const data: number[] = [];
  let i: number;
  for (i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    data.push(v);
  }
  const blocks: number[][] = [];
  let k = 0;
  for (i = 0; i < info[1] + info[3]; i++) {
    const len = i < info[1] ? info[2] : info[4];
    blocks.push(data.slice(k, k + len));
    k += len;
  }
  const div = qrRsDivisor(info[0]);
  const ecc = blocks.map((b) => qrRsRemainder(b, div));
  const out: number[] = [], longest = info[3] ? info[4] : info[2];
  for (i = 0; i < longest; i++) blocks.forEach((b) => { if (i < b.length) out.push(b[i]); });
  for (i = 0; i < info[0]; i++) ecc.forEach((e) => { out.push(e[i]); });
  return { version: ver, codewords: out };
}

export function qrMatrix(text: string): number[][] {
  const cw = qrCodewords(qrUtf8(text)), ver = cw.version, size = ver * 4 + 17;
  const m: number[][] = [], fn: boolean[][] = [];
  let x: number, y: number, i: number, j: number;
  for (y = 0; y < size; y++) {
    m.push([]); fn.push([]);
    for (x = 0; x < size; x++) { m[y].push(0); fn[y].push(false); }
  }
  function setFn(x: number, y: number, dark: boolean | number): void { m[y][x] = dark ? 1 : 0; fn[y][x] = true; }
  function bit(v: number, i: number): number { return (v >>> i) & 1; }
  function formatBits(mask: number): void {
    const d = mask;
    let rem = d, i: number;
    for (i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((d << 10) | rem) ^ 0x5412;
    for (i = 0; i <= 5; i++) setFn(8, i, bit(bits, i));
    setFn(8, 7, bit(bits, 6)); setFn(8, 8, bit(bits, 7)); setFn(7, 8, bit(bits, 8));
    for (i = 9; i < 15; i++) setFn(14 - i, 8, bit(bits, i));
    for (i = 0; i < 8; i++) setFn(size - 1 - i, 8, bit(bits, i));
    for (i = 8; i < 15; i++) setFn(8, size - 15 + i, bit(bits, i));
    setFn(8, size - 8, true);
  }
  for (i = 0; i < size; i++) { setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
  [[3, 3], [size - 4, 3], [3, size - 4]].forEach((c) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = c[0] + dx, yy = c[1] + dy;
      if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, d !== 2 && d !== 4);
    }
  });
  const ap = QR_ALIGN[ver], na = ap.length;
  for (i = 0; i < na; i++) for (j = 0; j < na; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
    for (let ay = -2; ay <= 2; ay++) for (let ax = -2; ax <= 2; ax++) setFn(ap[i] + ax, ap[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
  }
  formatBits(0);
  if (ver >= 7) {
    let vr = ver;
    for (i = 0; i < 12; i++) vr = (vr << 1) ^ ((vr >>> 11) * 0x1F25);
    const vbits = (ver << 12) | vr;
    for (i = 0; i < 18; i++) {
      const a = size - 11 + i % 3, b = Math.floor(i / 3);
      setFn(a, b, bit(vbits, i)); setFn(b, a, bit(vbits, i));
    }
  }
  let n = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
      x = right - j;
      y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
      if (!fn[y][x] && n < cw.codewords.length * 8) {
        m[y][x] = bit(cw.codewords[n >>> 3], 7 - (n & 7));
        n++;
      }
    }
  }
  function applyMask(mask: number): void {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let inv: boolean;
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
  function penalty(): number {
    let p = 0, x: number, y: number, run: number, line: number[], dark = 0;
    function lines(get: (a: number, c: number) => number): void {
      for (let a = 0; a < size; a++) {
        run = 1; line = [];
        let c: number;
        for (c = 0; c < size; c++) {
          line.push(get(a, c));
          if (c > 0 && line[c] === line[c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; }
          else run = 1;
        }
        const s = line.join('');
        for (c = 0; c + 11 <= size; c++) {
          const w = s.substr(c, 11);
          if (w === '10111010000' || w === '00001011101') p += 40;
        }
      }
    }
    lines((a, c) => m[a][c]);
    lines((a, c) => m[c][a]);
    for (y = 0; y < size; y++) for (x = 0; x < size; x++) {
      dark += m[y][x];
      if (x < size - 1 && y < size - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
    }
    const total = size * size;
    return p + (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  }
  let best = 0, bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(mask); formatBits(mask);
    const score = penalty();
    if (score < bestScore) { best = mask; bestScore = score; }
    applyMask(mask);
  }
  applyMask(best); formatBits(best);
  return m;
}

export function qrPath(m: number[][], quiet: number): string {
  let d = '';
  for (let y = 0; y < m.length; y++) {
    for (let x = 0; x < m.length; x++) {
      if (!m[y][x]) continue;
      const x0 = x;
      while (x + 1 < m.length && m[y][x + 1]) x++;
      d += 'M' + (x0 + quiet) + ' ' + (y + quiet) + 'h' + (x - x0 + 1) + 'v1h-' + (x - x0 + 1) + 'z';
    }
  }
  return d;
}
