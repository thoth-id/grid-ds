window.__test = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var out = {};
  function click(el) { ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (t) { el.dispatchEvent(new MouseEvent(t, { bubbles: true })); }); }
  function setVal(w, el, v) {
    var proto = el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : w.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  }

  var lw = frame('TemplateLogin'), ld = lw.document;
  out.loginAlert = !!ld.querySelector('.gds-alert');
  setVal(lw, ld.querySelector('input[type=email]'), '');
  click(ld.querySelector('button[type=submit]'));
  await wait(900);
  out.loginEmailError = (ld.querySelector('.gds-error') || {}).textContent;

  var tw = frame('TemplateTablePage'), td = tw.document;
  out.rows = td.querySelectorAll('tbody tr').length;
  click(td.querySelectorAll('tbody .gds-check-input')[0]);
  click(td.querySelectorAll('tbody .gds-check-input')[1]);
  await wait(50);
  out.bulk = (td.querySelector('[aria-label="Bulk actions"]') || {}).textContent;
  setVal(tw, td.querySelector('input[type=search]'), 'marina');
  await wait(50);
  out.filtered = td.querySelectorAll('tbody tr').length;
  setVal(tw, td.querySelector('input[type=search]'), 'zzz');
  await wait(50);
  out.empty = !!td.querySelector('.gds-empty-state');
  setVal(tw, td.querySelector('input[type=search]'), '');
  click(td.querySelector('.gds-pagination button[aria-current]').nextSibling);
  await wait(50);
  out.page2 = td.querySelector('.gds-pagination [aria-current=page]').textContent;
  click(td.querySelector('[role=switch]'));
  await wait(50);
  out.toggleEmpty = !!td.querySelector('.gds-empty-state');

  var sw = frame('TemplateSettings'), sd = sw.document;
  click(sd.querySelector('[role=switch]'));
  await wait(50);
  out.switchOff = sd.querySelector('[role=switch]').getAttribute('aria-checked');
  click(Array.prototype.find.call(sd.querySelectorAll('button'), function (b) { return b.textContent === 'Delete workspace'; }));
  await wait(80);
  out.dialog = !!sd.querySelector('[role=alertdialog]');
  sd.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await wait(80);
  out.dialogClosed = !sd.querySelector('[role=alertdialog]');

  var lp = frame('TemplateLanding').document;
  click(lp.querySelectorAll('.gds-acc-trigger')[1]);
  await wait(50);
  out.faq = lp.querySelectorAll('.gds-acc-trigger[aria-expanded=true]').length;
  out.plans = lp.querySelectorAll('.plan').length;

  var ad = frame('AppShell').document;
  out.shell = !!ad.querySelector('.gds-shell .gds-sidebar') && !!ad.querySelector('.gds-shell-content');
  out.header = !!frame('PageHeader').document.querySelector('.gds-pageheader-tabs [role=tab]');
  return out;
};
