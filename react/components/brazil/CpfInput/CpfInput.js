// @exports CpfInput, isCpf, formatCpf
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

function CpfInput(p) {
  return brDocInput(p, { mask: BR_CPF_MASK, length: 11, test: isCpf, key: 'br.cpf.invalid', fallback: 'Invalid CPF' });
}
