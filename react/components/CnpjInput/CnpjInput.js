// @exports CnpjInput, isCnpj, formatCnpj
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

function CnpjInput(p) {
  return brDocInput(p, { mask: BR_CNPJ_MASK, length: 14, test: isCnpj, upper: true, key: 'br.cnpj.invalid', fallback: 'Invalid CNPJ' });
}
