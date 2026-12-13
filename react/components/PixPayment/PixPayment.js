// @exports PixPayment, pixPayload, pixCrc16
function pixTlv(id, value) {
  var n = String(value.length);
  return id + (n.length < 2 ? '0' : '') + n + value;
}

function pixCrc16(text) {
  var crc = 0xFFFF;
  for (var i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8;
    for (var b = 0; b < 8; b++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
  }
  return ('000' + crc.toString(16).toUpperCase()).slice(-4);
}

function pixRound(v) { return Math.round(Number(v) * 100) / 100; }

function pixAscii(value, field, max, upper) {
  var s = String(value == null ? '' : value).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
  if (upper) s = s.toUpperCase();
  if (!s) throw new Error('pixPayload: "' + field + '" is required');
  if (upper) return s.slice(0, max).replace(/\s+$/, '');
  if (s.length > max) throw new Error('pixPayload: "' + field + '" has ' + s.length + ' characters, the maximum is ' + max);
  return s;
}

function pixPayload(o) {
  o = o || {};
  var key = String(o.key == null ? '' : o.key).trim();
  if (!key) throw new Error('pixPayload: "key" is required');
  if (!/^[\x21-\x7e]+$/.test(key)) throw new Error('pixPayload: "key" must be plain ASCII without spaces');
  var desc = o.description ? pixAscii(o.description, 'description', 72) : '';
  var account = pixTlv('00', 'br.gov.bcb.pix') + pixTlv('01', key) + (desc ? pixTlv('02', desc) : '');
  if (account.length > 99) throw new Error('pixPayload: "key" and "description" are too long together (the merchant account field holds 99 characters)');
  var amount = '';
  if (o.amount != null && o.amount !== '') {
    var n = pixRound(o.amount);
    if (!isFinite(n) || n <= 0) throw new Error('pixPayload: "amount" must be a number greater than zero');
    amount = n.toFixed(2);
    if (amount.length > 13) throw new Error('pixPayload: "amount" is too large');
  }
  var txid = o.txid == null || o.txid === '' ? '***' : String(o.txid);
  if (txid !== '***' && !/^[A-Za-z0-9]{1,25}$/.test(txid)) throw new Error('pixPayload: "txid" must be 1 to 25 letters or digits');
  var body = pixTlv('00', '01') + pixTlv('26', account) + pixTlv('52', '0000') + pixTlv('53', '986') +
    (amount ? pixTlv('54', amount) : '') + pixTlv('58', 'BR') +
    pixTlv('59', pixAscii(o.name, 'name', 25, true)) + pixTlv('60', pixAscii(o.city, 'city', 15, true)) +
    pixTlv('62', pixTlv('05', txid)) + '6304';
  return body + pixCrc16(body);
}

function pixCopy(text) {
  function legacy() {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacy(); });
  }
  return Promise.resolve(legacy());
}

function pixTime(v) {
  if (v == null || v === '') return null;
  var n = v instanceof Date ? v.getTime() : typeof v === 'number' ? v : new Date(v).getTime();
  return isNaN(n) ? null : n;
}

function pixClock(sec) {
  var m = Math.floor(sec / 60), s = sec % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

var PIX_BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function PixPayment(p) {
  var t = useT();
  var built = React.useMemo(function () {
    if (p.payload) return { code: p.payload };
    try {
      return { code: pixPayload({ key: p.pixKey, name: p.name, city: p.city, amount: p.amount, txid: p.txid, description: p.description }) };
    } catch (e) { return { error: e.message }; }
  }, [p.payload, p.pixKey, p.name, p.city, p.amount, p.txid, p.description]);
  var exp = pixTime(p.expiresAt), fixedNow = pixTime(p.now);
  var ts = useState(Date.now), tick = ts[0], setTick = ts[1];
  var now = fixedNow != null ? fixedNow : tick;
  var left = exp == null ? null : Math.max(0, Math.ceil((exp - now) / 1000));
  var status = p.status === 'paid' ? 'paid' : p.status === 'expired' || left === 0 ? 'expired' : 'waiting';
  var live = fixedNow == null && exp != null && status === 'waiting';
  useEffect(function () {
    if (!live) return;
    setTick(Date.now());
    var id = setInterval(function () { setTick(Date.now()); }, 1000);
    return function () { clearInterval(id); };
  }, [live, exp]);
  var fired = useRef(null);
  var timedOut = left === 0 && p.status !== 'paid';
  useEffect(function () {
    if (!timedOut) { fired.current = null; return; }
    if (fired.current === exp) return;
    fired.current = exp;
    if (p.onExpire) p.onExpire();
  }, [timedOut, exp]);
  var cs = useState(false), copied = cs[0], setCopied = cs[1];
  var timer = useRef(0);
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  function copy() {
    pixCopy(built.code).then(function (ok) {
      if (!ok) return;
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(function () { setCopied(false); }, 1500);
      if (p.onCopy) p.onCopy(built.code);
    });
  }
  var size = p.size || 192;
  var amount = p.amount != null && p.amount !== '' ? PIX_BRL.format(pixRound(p.amount)) : null;
  var media;
  if (built.error) media = null;
  else if (status === 'paid') media = h('div', { className: 'gds-pix-state is-paid', style: { width: size, height: size } }, h(Icon, { name: 'check_circle', size: 48 }));
  else if (status === 'expired') media = h('div', { className: 'gds-pix-state is-expired', style: { width: size, height: size } }, h(Icon, { name: 'warning', size: 48 }));
  else media = h(QrCode, { value: built.code, size: size, label: t('pix.qr.label', 'QR code') });
  var copyLabel = copied ? t('pix.copied', 'Copied') : t('pix.copy', 'Copy');
  return h('div', { className: cx('gds-pix', p.className) },
    h('div', { className: 'gds-pix-box is-' + status, role: 'group', 'aria-label': t('pix.title', 'Pay with Pix') },
      media && h('div', { className: 'gds-pix-media' }, media),
      h('div', { className: 'gds-pix-main' },
        built.error && h(Alert, { tone: 'danger', title: t('pix.error', 'Could not build the Pix code') }, built.error),
        !built.error && h('div', { className: 'gds-pix-head' },
          amount && h('div', { className: 'gds-pix-amountbox' },
            h('span', { className: 'gds-pix-label' }, t('pix.amount', 'Amount to pay')),
            h('span', { className: 'gds-pix-amount' }, amount)),
          status === 'waiting' && left != null && h('div', { className: 'gds-pix-countdown' },
            h('span', { className: 'gds-pix-label' }, t('pix.expiresIn', 'Expires in')),
            h('span', { className: 'gds-pix-time', role: 'timer' }, pixClock(left)))),
        !built.error && status === 'waiting' && h('div', { className: 'gds-pix-status', role: 'status' },
          h(Spinner, { size: 'sm', label: '' }), t('pix.waiting', 'Waiting for payment')),
        !built.error && status === 'paid' && h(Alert, { tone: 'success', title: t('pix.paid', 'Payment received') }, t('pix.paidHint', 'Your Pix payment was confirmed.')),
        !built.error && status === 'expired' && h(Alert, {
          tone: 'warning', title: t('pix.expired', 'This code expired'),
          action: h(Button, { size: 'sm', onClick: p.onRegenerate }, t('pix.regenerate', 'Generate new code'))
        }, t('pix.expiredHint', 'Generate a new code to pay with Pix.')),
        !built.error && status === 'waiting' && h('div', { className: 'gds-pix-copy' },
          h(InputTextArea, {
            label: t('pix.code.label', 'Pix copy and paste code'), value: built.code, locked: true, nativeProps: { rows: 4 }, className: 'gds-pix-code',
            onFocus: function (e) { e.target.select(); }
          }),
          h(Button, { icon: copied ? 'check' : 'content_copy', onClick: copy }, copyLabel),
          h('span', { className: 'gds-sr', role: 'status' }, copied ? t('pix.copied', 'Copied') : '')),
        !built.error && status === 'waiting' && h('div', { className: 'gds-pix-steps' },
          h('strong', { className: 'gds-pix-label' }, t('pix.steps.title', 'How to pay')),
          h('ol', null,
            h('li', null, t('pix.step1', 'Open your bank app and choose Pix.')),
            h('li', null, t('pix.step2', 'Scan the QR code, or choose Pix copy and paste and paste the code.')),
            h('li', null, t('pix.step3', 'Check the amount and confirm the payment.')))))));
}
