// @exports isCpf, isCnpj, formatCpf, formatCnpj, formatPhone, formatCep
var BR_TOKENS = { '0': /[0-9]/, 'A': /[A-Za-z]/, '*': /[0-9A-Za-z]/ };

var MasksCtx = React.createContext(null);

function brToken(tokens, c) {
  if (tokens && Object.prototype.hasOwnProperty.call(tokens, c)) return tokens[c];
  return BR_TOKENS[c];
}

function brIsSlot(c, tokens) { return !!brToken(tokens, c); }

function brAccepts(slot, ch, tokens) { return brToken(tokens, slot).test(ch); }

function brResolve(mask, s) { return typeof mask === 'function' ? mask(s) : mask; }

function brSlots(m, tokens) { return m.split('').filter(function (c) { return brIsSlot(c, tokens); }); }

// Greedy: each typed character fills the next slot if it fits, otherwise it is dropped (separators, typos).
function brCleanWith(m, text, upper, tokens) {
  var slots = brSlots(m, tokens), raw = '';
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (raw.length < slots.length && brAccepts(slots[raw.length], ch, tokens)) raw += upper ? ch.toUpperCase() : ch;
  }
  return raw;
}

function brClean(mask, text, upper, tokens) {
  var m = brResolve(mask, text.replace(/[^0-9A-Za-z]/g, ''));
  var raw = brCleanWith(m, text, upper, tokens);
  var m2 = brResolve(mask, raw);
  return m2 === m ? raw : brCleanWith(m2, text, upper, tokens);
}

// A separator is written only when a character follows it, so "123" stays "123" and not "123.".
function brFormat(mask, text, upper, tokens) {
  var raw = brClean(mask, text, upper, tokens), m = brResolve(mask, raw), out = '', k = 0;
  for (var i = 0; i < m.length && k < raw.length; i++) {
    var c = m.charAt(i);
    if (brIsSlot(c, tokens)) out += raw.charAt(k++); else out += c;
  }
  return out;
}

function brDigits(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }

var BR_CPF_MASK = '000.000.000-00';

function isCpf(value) {
  var d = brDigits(value);
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  for (var t = 9; t < 11; t++) {
    var s = 0;
    for (var i = 0; i < t; i++) s += +d.charAt(i) * (t + 1 - i);
    if ((s * 10) % 11 % 10 !== +d.charAt(t)) return false;
  }
  return true;
}

function formatCpf(value) { return brFormat(BR_CPF_MASK, String(value == null ? '' : value)); }

var BR_CNPJ_MASK = '**.***.***/****-00';

var BR_CNPJ_W1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

var BR_CNPJ_W2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function brCnpjDv(chars, weights) {
  var s = 0;
  for (var i = 0; i < weights.length; i++) s += (chars.charCodeAt(i) - 48) * weights[i];
  var r = s % 11;
  return r < 2 ? 0 : 11 - r;
}

// Digits and letters, so it accepts the numeric CNPJ and the alphanumeric one (letters count as ASCII code - 48).
function isCnpj(value) {
  var c = String(value == null ? '' : value).toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || /^(.)\1+$/.test(c)) return false;
  return brCnpjDv(c, BR_CNPJ_W1) === +c.charAt(12) && brCnpjDv(c, BR_CNPJ_W2) === +c.charAt(13);
}

function formatCnpj(value) { return brFormat(BR_CNPJ_MASK, String(value == null ? '' : value), true); }

var BR_CEP_MASK = '00000-000';

function formatCep(value) { return brFormat(BR_CEP_MASK, String(value == null ? '' : value)); }

function brPhoneMask(raw) { return raw.length > 10 ? '(00) 00000-0000' : '(00) 0000-0000'; }

// Drops the country code from "+55 11 ..." and from pasted "5511..." numbers.
function brPhoneStrip(text, paste) {
  var t = String(text == null ? '' : text), d = brDigits(t);
  if (/^\s*\+\s*55/.test(t) || (paste && d.length > 11 && d.slice(0, 2) === '55')) return d.slice(2);
  return t;
}

function formatPhone(value) { return brFormat(brPhoneMask, brPhoneStrip(value, true)); }
