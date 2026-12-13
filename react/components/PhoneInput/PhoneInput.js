// @exports PhoneInput, formatPhone
function brPhoneMask(raw) { return raw.length > 10 ? '(00) 00000-0000' : '(00) 0000-0000'; }

// Drops the country code from "+55 11 ..." and from pasted "5511..." numbers.
function brPhoneStrip(text, paste) {
  var t = String(text == null ? '' : text), d = brDigits(t);
  if (/^\s*\+\s*55/.test(t) || (paste && d.length > 11 && d.slice(0, 2) === '55')) return d.slice(2);
  return t;
}

function formatPhone(value) { return brFormat(brPhoneMask, brPhoneStrip(value, true)); }

function PhoneInput(p) {
  return h(MaskedInput, Object.assign({ type: 'tel', inputMode: 'tel', autoComplete: 'tel-national', placeholder: '(00) 00000-0000' }, omit(p, ['showCountryCode']), {
    mask: brPhoneMask,
    sanitize: brPhoneStrip,
    prefix: p.showCountryCode ? '+55' : p.prefix
  }));
}
