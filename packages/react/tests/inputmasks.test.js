window.__tests = window.__tests || {};

window.__tests['inputmasks'] = async function () {
  var out = {}, failed = [];
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  function is(name, got, want) {
    out[name] = got;
    if (JSON.stringify(got) !== JSON.stringify(want)) failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want));
  }
  function setVal(w, el, v) {
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new w.InputEvent('input', { bubbles: true, inputType: 'insertText' }));
  }
  function blur(w, el) { el.focus(); el.blur(); }
  function mount(w, node) {
    var box = w.document.createElement('div');
    w.document.body.appendChild(box);
    w.ReactDOM.createRoot(box).render(node);
    return box;
  }
  function alertText(box) { var a = box.querySelector('.gds-error'); return a ? a.textContent : ''; }

  var w = frame('InputMask'), d = w.document, G = w.Grid, h = w.React.createElement, box, el;

  var masks = G.defineMasks({
    placa: { mask: 'AAA-0A00', uppercase: true, validate: function (raw) { return raw.length === 7 || 'Placa incompleta'; } },
    hex: { mask: 'HH:HH:HH', tokens: { H: /[0-9a-f]/i }, uppercase: true },
    sku: { mask: 'AA-0000' }
  });

  box = mount(w, h(G.GridProvider, { masks: masks },
    h(G.Input.Mask, { 'aria-label': 'Placa', mask: 'placa' }),
    h(G.Input.Mask, { 'aria-label': 'Hex', mask: 'hex', name: 'hex' }),
    h(G.Input.Mask, { 'aria-label': 'Sku', mask: 'sku' })));
  await wait();
  var placa = box.querySelector('[aria-label=Placa]'), hex = box.querySelector('[aria-label=Hex]'), sku = box.querySelector('[aria-label=Sku]');
  setVal(w, placa, 'bra2e19'); await wait();
  is('registered', [placa.value, placa.getAttribute('inputmode')], ['BRA-2E19', null]);
  setVal(w, hex, 'a1zz2b3c4d'); await wait();
  is('custom_tokens', [hex.value, box.querySelector('input[type=hidden][name=hex]').value], ['A1:2B:3C', 'A12B3C']);
  setVal(w, sku, 'ab12345'); await wait();
  is('registered_plain', sku.value, 'ab-1234');

  box = mount(w, h(G.Input.Mask, { 'aria-label': 'Date', mask: '00/00/0000' }));
  await wait();
  el = box.querySelector('input');
  setVal(w, el, '31122024'); await wait();
  is('one_off', [el.value, el.getAttribute('inputmode')], ['31/12/2024', 'numeric']);

  box = mount(w, h(G.Input.Mask, { 'aria-label': 'Code', mask: 'AA-**' }));
  await wait();
  el = box.querySelector('input');
  is('input_mode_text', el.getAttribute('inputmode'), null);
  box = mount(w, h(G.Input.Mask, { 'aria-label': 'Code2', mask: '00-00', nativeProps: { inputMode: 'decimal' } }));
  await wait();
  is('input_mode_override', box.querySelector('input').getAttribute('inputmode'), 'decimal');

  box = mount(w, h(G.GridProvider, { masks: masks }, h(G.Input.Mask, { 'aria-label': 'PlacaV', mask: 'placa' })));
  await wait();
  el = box.querySelector('input');
  setVal(w, el, 'abc12'); await wait();
  is('validate_quiet_until_blur', [alertText(box), el.getAttribute('aria-invalid')], ['', null]);
  blur(w, el); await wait();
  is('validate_blur', [alertText(box), el.getAttribute('aria-invalid')], ['Placa incompleta', 'true']);
  setVal(w, el, 'abc1d23'); await wait();
  is('validate_clears', [alertText(box), el.getAttribute('aria-invalid')], ['', null]);

  box = mount(w, h(G.Input.Mask, { 'aria-label': 'Cpf', mask: 'cpf' }));
  await wait();
  el = box.querySelector('input');
  setVal(w, el, '12345678900'); await wait();
  is('cpf_full_bad', [el.value, alertText(box)], ['123.456.789-00', 'Invalid CPF']);
  setVal(w, el, '12345678909'); await wait();
  is('cpf_ok', alertText(box), '');
  setVal(w, el, '123456'); await wait();
  is('cpf_partial_quiet', alertText(box), '');

  box = mount(w, h(G.Input.Mask, { 'aria-label': 'Cnpj', mask: 'cnpj' }));
  await wait();
  el = box.querySelector('input');
  setVal(w, el, '11222333000181'); await wait();
  is('cnpj_ok', [el.value, alertText(box)], ['11.222.333/0001-81', '']);
  setVal(w, el, '11222333000182'); await wait();
  is('cnpj_bad', alertText(box), 'Invalid CNPJ');

  box = mount(w, h(G.Input.Mask, { 'aria-label': 'Cep', mask: 'cep' }));
  await wait();
  el = box.querySelector('input');
  setVal(w, el, '0131'); await wait();
  blur(w, el); await wait();
  is('cep_short_blur', alertText(box), 'Invalid CEP');

  box = mount(w, h(G.Input.Tel, { 'aria-label': 'TelV' }));
  await wait();
  el = box.querySelector('input');
  setVal(w, el, '119'); await wait();
  blur(w, el); await wait();
  is('phone_short_blur', alertText(box), 'Invalid phone number');
  setVal(w, el, '1187654321'); await wait();
  is('phone_ten_ok', [el.value, alertText(box)], ['(11) 8765-4321', '']);

  box = mount(w, h(G.Input.Mask, { 'aria-label': 'Own', mask: 'cpf', error: 'Mine', defaultValue: '12345678900' }));
  await wait();
  is('user_error_wins', alertText(box), 'Mine');
  box = mount(w, h(G.Input.Mask, { 'aria-label': 'Lk', mask: 'cpf', locked: true, defaultValue: '12345678900' }));
  await wait();
  is('locked_no_error', alertText(box), '');

  box = mount(w, h(G.Input.Mask, { 'aria-label': 'Fn', mask: function (r) { return r.length > 2 ? '00-000' : '00-00'; }, defaultValue: '1234' }));
  await wait();
  is('function_mask', box.querySelector('input').value, '12-34');

  if (failed.length) throw new Error(failed.join(' | '));
  return out;
};
