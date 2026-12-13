window.__tests = window.__tests || {};

window.__tests['br'] = async function () {
  var out = {};
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  function field(w, label, nth) {
    var ls = Array.prototype.filter.call(w.document.querySelectorAll('label'), function (l) { return l.textContent === label; });
    return w.document.getElementById(ls[nth || 0].htmlFor);
  }
  function edit(w, el, text, caret, type) {
    el.focus();
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, text);
    el.setSelectionRange(caret, caret);
    el.dispatchEvent(new w.InputEvent('input', { bubbles: true, inputType: type || 'insertText' }));
  }
  async function type(w, el, chars) {
    for (var i = 0; i < chars.length; i++) { edit(w, el, el.value + chars[i], el.value.length + 1); await wait(); }
  }
  function errorOf(el) { var d = el.getAttribute('aria-describedby'); var n = d && el.ownerDocument.getElementById(d); return n && n.classList.contains('gds-error') ? n.textContent : null; }

  var w = frame('MaskedInput');
  var date = field(w, 'Data de nascimento');
  await type(w, date, '12345678');
  out.date_typed = date.value;
  out.date_inputmode = date.getAttribute('inputmode');
  edit(w, date, '12/34', 5, 'deleteContentBackward'); await wait();
  edit(w, date, '129/34', 3); await wait();
  out.mid_value = date.value;
  out.mid_caret = date.selectionStart;
  edit(w, date, '12/9a3/4', 5); await wait();
  out.reject_letter = date.value;
  out.reject_caret = date.selectionStart;
  var plate = field(w, 'Placa do veículo');
  out.plate_upper = plate.value;
  out.plate_inputmode = plate.getAttribute('inputmode');
  var card = field(w, 'Cartão');
  out.card = card.value;
  out.disabled_masked = field(w, 'Protocolo').value;

  w = frame('CpfInput');
  var cpf = field(w, 'CPF', 0);
  out.cpf_valid_value = cpf.value;
  out.cpf_valid_error = errorOf(cpf);
  out.cpf_valid_hint = w.document.getElementById(cpf.getAttribute('aria-describedby')).textContent;
  var invalid = field(w, 'CPF', 1);
  out.cpf_invalid_change_error = errorOf(invalid);
  out.cpf_invalid_aria = invalid.getAttribute('aria-invalid');
  out.cpf_pt_error = errorOf(field(w, 'CPF', 2));
  out.cpf_custom_error = errorOf(field(w, 'CPF', 3));
  var submit = w.document.querySelectorAll('button');
  out.submit_disabled = Array.prototype.map.call(submit, function (b) { return b.disabled; }).join(',');
  var phone = field(w, 'Phone', 0);
  out.phone_in_form = phone.value + ' | ' + phone.getAttribute('autocomplete') + ' | ' + phone.closest('.gds-affix').textContent.indexOf('+55');
  out.cep_in_form = field(w, 'CEP', 0).value;

  var blank = field(w, 'CPF', 1);
  edit(w, blank, '', 0, 'deleteContentBackward'); await wait();
  edit(w, blank, '12345678909', 11, 'insertFromPaste'); await wait();
  out.paste_raw = blank.value;
  out.paste_valid_error = errorOf(blank);
  edit(w, blank, '123.456.789-09', 14, 'insertFromPaste'); await wait();
  out.paste_formatted = blank.value;
  edit(w, blank, '123456.789-09', 3, 'deleteContentBackward'); await wait();
  out.backspace_value = blank.value;
  out.backspace_caret = blank.selectionStart;
  edit(w, blank, '123.456.789-1', 13); await wait();
  out.cpf_incomplete_change = errorOf(blank);
  edit(w, blank, '111.111.111-11', 14, 'insertFromPaste'); await wait();
  out.cpf_repeated_error = errorOf(blank);

  w = frame('CnpjInput');
  var c1 = field(w, 'CNPJ', 0), c2 = field(w, 'CNPJ (alphanumeric, from July 2026)'), c3 = field(w, 'CNPJ, checked while typing');
  out.cnpj_numeric = c1.value + ' ' + errorOf(c1);
  out.cnpj_alnum = c2.value + ' ' + errorOf(c2);
  out.cnpj_change_error = errorOf(c3);
  out.cnpj_inputmode = c1.getAttribute('inputmode');
  edit(w, c1, '11.222.333/0001-82', 18, 'insertFromPaste'); await wait();
  out.cnpj_blur_before = errorOf(c1);
  c1.blur(); await wait();
  out.cnpj_blur_after = errorOf(c1);
  edit(w, c1, '', 0, 'deleteContentBackward'); await wait();
  await type(w, c1, '12abc34501de35'); c1.blur(); await wait();
  out.cnpj_typed_alnum = c1.value + ' ' + errorOf(c1);
  out.cnpj_letter_in_check = (function () { edit(w, c1, '12.ABC.345/01DE-3X', 18); return c1.value; })();
  await wait();

  w = frame('PhoneInput');
  out.phone_mobile = field(w, 'Celular').value;
  var land = field(w, 'Telefone fixo');
  out.phone_landline = land.value;
  await type(w, land, '5');
  out.phone_landline_plus1 = land.value;
  edit(w, land, '(11) 34567-890', 14, 'deleteContentBackward'); await wait();
  out.phone_back_to_10 = land.value;
  var wa = field(w, 'WhatsApp');
  out.phone_prefix = wa.closest('.gds-affix').firstChild.textContent + ' ' + wa.value;
  var contact = field(w, 'Contato');
  edit(w, contact, '+55 11 91234-5678', 17, 'insertFromPaste'); await wait();
  out.phone_paste_cc = contact.value;
  out.phone_raw_hint = w.document.getElementById(wa.getAttribute('aria-describedby')).textContent;
  out.phone_attrs = wa.getAttribute('autocomplete') + ' ' + wa.type;

  w = frame('CepInput');
  var cep = field(w, 'CEP', 0);
  await type(w, cep, '0');
  out.cep_partial = cep.value;
  out.cep_hint_before = w.document.getElementById(cep.getAttribute('aria-describedby')).textContent;
  await type(w, cep, '100');
  out.cep_full = cep.value;
  out.cep_hint_after = w.document.getElementById(cep.getAttribute('aria-describedby')).textContent;

  var gx = frame('CpfInput').Grid;
  out.helpers = [gx.isCpf('529.982.247-25'), gx.isCpf('52998224726'), gx.isCpf('00000000000'), gx.isCnpj('11.222.333/0001-81'), gx.isCnpj('11222333000180'), gx.isCnpj('12.ABC.345/01DE-35'), gx.isCnpj('12.ABC.345/01DE-36'), gx.isCnpj('00000000000000')].join(',');
  out.formatters = [gx.formatCpf('12345678909'), gx.formatCnpj('12abc34501de35'), gx.formatPhone('11912345678'), gx.formatPhone('1134567890'), gx.formatPhone('+5511912345678'), gx.formatCep('01310100'), gx.formatCpf('123')].join(' | ');
  out.pt_dictionary = !!(gx.strings && gx.strings.ptBR);
  return out;
};

window.__tests['pix'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var out = {};
  var wq = frame('QrCode'), G = wq.Grid, h = wq.React.createElement;

  out.crc = G.pixCrc16('123456789') === '29B1';
  var p1 = G.pixPayload({ key: 'pagamentos@acme.com.br', name: 'Acme Comércio Ltda', city: 'São Paulo', amount: 349.9, txid: 'PED20481' });
  out.payload1 = p1 === '00020126440014br.gov.bcb.pix0122pagamentos@acme.com.br5204000053039865406349.905802BR5918ACME COMERCIO LTDA6009SAO PAULO62120508PED2048163045B39';
  var p2 = G.pixPayload({ key: '+5511987654321', name: 'Marina Souza', city: 'Curitiba' });
  out.payload2 = p2 === '00020126360014br.gov.bcb.pix0114+55119876543215204000053039865802BR5912MARINA SOUZA6008CURITIBA62070503***63041A7D';
  var p3 = G.pixPayload({ key: '3f0c1e52-7a4b-4d1e-9c1a-5b7e2a9d8c11', name: 'Acme', city: 'Rio', amount: 1280, txid: 'PED1', description: 'Pedido 20481, 3 itens' });
  out.payload3 = p3 === '00020126830014br.gov.bcb.pix01363f0c1e52-7a4b-4d1e-9c1a-5b7e2a9d8c110221Pedido 20481, 3 itens52040000530398654071280.005802BR5904ACME6003RIO62080504PED163044D44';
  function throws(args) { try { G.pixPayload(args); return null; } catch (e) { return e.message; } }
  var base = { key: 'a@b.co', name: 'Loja', city: 'Recife' };
  out.errors = [
    throws({ name: 'Loja', city: 'Recife' }),
    throws(Object.assign({}, base, { txid: 'PED-1' })),
    throws(Object.assign({}, base, { amount: -3 })),
    throws(Object.assign({}, base, { description: new Array(80).join('x') }))
  ].map(function (m) { return !!m && /^pixPayload: /.test(m); });
  var cut = G.pixPayload(Object.assign({}, base, { name: 'Comércio de Alimentos Santos Ltda', city: 'São José dos Pinhais', amount: 10.006 }));
  out.truncated = cut.indexOf('5925COMERCIO DE ALIMENTOS SAN6015SAO JOSE DOS PI') > 0 && cut.indexOf('540510.01') > 0;

  var host = wq.document.createElement('div');
  wq.document.body.appendChild(host);
  var root = wq.ReactDOM.createRoot(host);
  var longText = p3 + p3.slice(0, 120);
  var values = [p2, p1, longText];
  root.render(h('div', null, values.map(function (v, i) { return h(G.QrCode, { key: i, value: v, size: 240 }); })));
  await wait(100);
  var svgs = host.querySelectorAll('svg.gds-qr');
  out.qrCount = svgs.length;
  out.qrAria = svgs[0].getAttribute('role') + ':' + !!svgs[0].getAttribute('aria-label');
  out.lengths = values.map(function (v) { return v.length; });
  out.modules = [].map.call(svgs, function (s) { return s.getAttribute('viewBox').split(' ')[2] - 8; });
  // BarcodeDetector never answers under check.py's virtual clock; it is reported as skipped there and checked in a normal Chrome.
  try {
    var det = new wq.BarcodeDetector({ formats: ['qr_code'] });
    out.decoded = [];
    for (var i = 0; i < svgs.length; i++) {
      var xml = new wq.XMLSerializer().serializeToString(svgs[i]);
      var img = new wq.Image();
      await Promise.race([new Promise(function (res, rej) { img.onload = res; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml); }), wait(500).then(function () { throw new Error('svg image load timed out'); })]);
      var cv = wq.document.createElement('canvas');
      cv.width = cv.height = 480;
      var ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, 480, 480);
      var found = await Promise.race([det.detect(cv), wait(500).then(function () { throw new Error('detect timed out'); })]);
      out.decoded.push(found.length === 1 && found[0].rawValue === values[i]);
    }
  } catch (e) {
    out.decoded = 'skipped: ' + e.message;
  }
  root.unmount();
  host.remove();

  var wp = frame('PixPayment'), d = wp.document, text = function (sel) { var e = d.querySelector(sel); return e ? e.textContent : null; };
  out.initial = { amount: text('.gds-pix-amount').replace(/\s/g, ' '), time: /^\d\d:\d\d$/.test(text('.gds-pix-time')), status: text('.gds-pix-status'), field: d.querySelector('.gds-pix-code').readOnly };
  out.qrInPreview = !!d.querySelector('svg.gds-qr[role=img]');
  var t1 = text('.gds-pix-time');
  var clip = [];
  Object.defineProperty(wp.navigator, 'clipboard', { configurable: true, value: { writeText: function (x) { clip.push(x); return Promise.resolve(); } } });
  var copyBtn = d.querySelector('.gds-pix-copy .gds-btn');
  copyBtn.click();
  await wait(150);
  out.copied = { label: d.querySelector('.gds-pix-copy .gds-btn').textContent, live: d.querySelector('.gds-pix-copy .gds-sr').textContent, count: text('#copies'), text: clip[0] === d.querySelector('.gds-pix-code').value };
  await wait(1700);
  out.copyReset = d.querySelector('.gds-pix-copy .gds-btn').textContent;
  out.ticks = t1 !== text('.gds-pix-time');
  var seg = d.querySelectorAll('.gds-seg-item');
  seg[1].click();
  await wait(100);
  out.paid = { alert: !!d.querySelector('.gds-alert--success'), qr: !!d.querySelector('svg.gds-qr'), field: !!d.querySelector('.gds-pix-code') };
  seg[2].click();
  await wait(100);
  out.expired = { alert: !!d.querySelector('.gds-alert--warning[role=alert]'), qr: !!d.querySelector('svg.gds-qr'), btn: text('.gds-alert-action .gds-btn') };
  d.querySelector('.gds-alert-action .gds-btn').click();
  await wait(150);
  out.regenerated = { waiting: !!d.querySelector('.gds-pix-status'), seg: d.querySelector('.gds-seg-item[aria-checked=true]').dataset.v, time: text('.gds-pix-time') };

  var host2 = d.createElement('div');
  d.body.appendChild(host2);
  var root2 = wp.ReactDOM.createRoot(host2);
  var expired = 0, base0 = Date.now();
  var h2 = wp.React.createElement;
  root2.render(h2(wp.Grid.PixPayment, { payload: p1, expiresAt: base0 + 1500, onExpire: function () { expired++; } }));
  await wait(100);
  out.live = d.querySelectorAll('.gds-pix-box')[1].querySelector('.gds-pix-time').textContent;
  await wait(2200);
  var box2 = d.querySelectorAll('.gds-pix-box')[1];
  out.expireAuto = { status: !!box2.querySelector('.gds-alert--warning'), calls: expired };
  root2.render(h2(wp.Grid.PixPayment, { payload: p1, expiresAt: base0 + 600000, now: base0 + 60000 }));
  await wait(100);
  out.fixedClock = d.querySelectorAll('.gds-pix-box')[1].querySelector('.gds-pix-time').textContent;
  root2.render(h2(wp.Grid.PixPayment, { pixKey: 'x@y.z', name: new Array(30).join('a'), city: 'Rio' }));
  await wait(100);
  out.badInput = !!d.querySelectorAll('.gds-pix-box')[1].querySelector('.gds-alert--danger');
  root2.unmount();
  host2.remove();

  var wt = frame('TemplateCheckout'), td = wt.document;
  var before = td.querySelector('#total').textContent;
  var radios = td.querySelectorAll('.gds-choice input');
  radios[1].click();
  await wait(100);
  out.template = { before: before.replace(/\s/g, ' '), card: td.querySelector('#total').textContent.replace(/\s/g, ' '), pix: !!td.querySelector('.gds-pix'), cardField: !!td.querySelector('input[autocomplete=cc-number]') };
  radios[0].click();
  await wait(100);
  out.template.pixBack = !!td.querySelector('.gds-pix svg.gds-qr');
  return out;
};
