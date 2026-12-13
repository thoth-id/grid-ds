window.__tests = window.__tests || {};

window.__tests['inputs'] = async function () {
  var out = {};
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  function setVal(w, el, v) {
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
  }
  function key(w, el, k) { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }
  function ptr(w, el, type) { el.dispatchEvent(new w.PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 1, pointerType: 'mouse' })); }

  var w = frame('NumberInput'), d = w.document;
  var qty = d.querySelectorAll('input[role=spinbutton]')[0], price = d.querySelectorAll('input[role=spinbutton]')[1];
  var btns = d.querySelectorAll('.gds-num')[0].querySelectorAll('button');
  qty.focus();
  key(w, qty, 'ArrowUp'); await wait();
  out.num_up = qty.value;
  key(w, qty, 'PageUp'); await wait();
  out.num_pageup = qty.value;
  key(w, qty, 'End'); await wait();
  out.num_end = qty.value;
  key(w, qty, 'Home'); await wait();
  out.num_home = qty.value;
  qty.blur();
  ptr(w, btns[1], 'pointerdown'); await wait(900); ptr(w, btns[1], 'pointerup');
  out.num_hold = qty.value;
  setVal(w, qty, '500'); qty.blur(); await wait();
  out.num_clamped = qty.value;
  out.num_role = qty.getAttribute('role') + ' ' + qty.getAttribute('aria-valuenow') + ' ' + qty.getAttribute('aria-valuemax');
  out.num_ptbr = price.value;
  price.focus(); setVal(w, price, '9876,5'); price.blur(); await wait();
  out.num_ptbr_blur = price.value;
  price.focus(); key(w, price, 'ArrowUp'); await wait();
  out.num_ptbr_up = price.value + ' / ' + price.getAttribute('aria-valuenow');

  w = frame('MultiSelect'); d = w.document;
  var inp = d.querySelectorAll('input[role=combobox]')[1];
  var T = 1, L = 0;
  var tags = function (i) { return Array.prototype.map.call(d.querySelectorAll('.gds-ms')[i].querySelectorAll('.gds-tag-label'), function (x) { return x.textContent; }).join(','); };
  out.ms_start = tags(T);
  inp.focus(); setVal(w, inp, 'oper'); await wait();
  out.ms_filter = Array.prototype.map.call(d.querySelectorAll('[role=option]'), function (x) { return x.textContent; }).join('|');
  setVal(w, inp, 'juri'); await wait();
  out.ms_accent = Array.prototype.map.call(d.querySelectorAll('[role=option]'), function (x) { return x.textContent; }).join('|');
  key(w, inp, 'Enter'); await wait();
  out.ms_enter = tags(T);
  setVal(w, inp, 'fin'); await wait();
  key(w, inp, 'ArrowDown'); key(w, inp, 'Enter'); await wait();
  out.ms_arrow_enter = tags(T);
  key(w, inp, 'Backspace'); await wait();
  out.ms_backspace = tags(T);
  d.querySelectorAll('.gds-ms')[T].querySelector('.gds-tag-x').click(); await wait();
  out.ms_x = tags(T);
  var inp2 = d.querySelectorAll('input[role=combobox]')[0];
  inp2.focus(); setVal(w, inp2, 'novo'); await wait();
  out.ms_create_row = (d.querySelector('[role=option]') || {}).textContent;
  key(w, inp2, 'Enter'); await wait();
  out.ms_created = tags(L);
  setVal(w, inp2, 'x'); key(w, inp2, 'Enter'); await wait();
  setVal(w, inp2, 'y'); key(w, inp2, 'Enter'); await wait();
  out.ms_max = tags(L) + ' listbox=' + !!d.getElementById(inp2.id + '-l');

  w = frame('FileInput'); d = w.document;
  out.file_rows = d.querySelectorAll('.gds-file').length;
  out.file_rejected = (d.querySelector('[role=alert]') || {}).textContent;
  out.file_size = (d.querySelector('.gds-file-size') || {}).textContent;
  out.file_bar = !!d.querySelector('[role=progressbar]');
  var drop = d.querySelector('.gds-drop');
  var dt = new w.DataTransfer();
  dt.items.add(new w.File(['a'], 'logo.png', { type: 'image/png' }));
  drop.dispatchEvent(new w.DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
  await wait();
  out.file_over = drop.classList.contains('is-over');
  drop.dispatchEvent(new w.DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
  await wait();
  out.file_after_drop = d.querySelectorAll('.gds-drop')[0].parentNode.querySelectorAll('.gds-file').length + ' over=' + drop.classList.contains('is-over');
  var rm = d.querySelector('.gds-file button');
  rm.click(); await wait();
  out.file_after_remove = d.querySelectorAll('.gds-file').length;
  out.file_compact = (d.querySelector('.gds-file-btn-name') || {}).textContent;

  w = frame('DownloadButton'); d = w.document;
  var bs = d.querySelectorAll('.gds-dl-btn');
  out.dl_working = bs[3].textContent + ' busy=' + bs[3].getAttribute('aria-busy');
  out.dl_error = bs[2].textContent + ' | ' + ((d.querySelector('[role=alert]') || {}).textContent);
  var made = 0, orig = w.URL.createObjectURL;
  w.URL.createObjectURL = function (b) { made++; return orig.call(w.URL, b); };
  bs[1].click(); await wait(1200);
  out.dl_done = bs[1].textContent + ' blobs=' + made + ' live=' + d.querySelectorAll('[aria-live=polite]')[1].textContent;
  await wait(2200);
  out.dl_idle = bs[1].textContent;
  return out;
};
