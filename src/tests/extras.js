window.__test = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var r = {};
  function key(w, el, k, shift) { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, shiftKey: !!shift, bubbles: true, cancelable: true })); }
  function type(w, ta, v) {
    Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(ta, v);
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
  }

  var wa = frame('AlertDialog'), da = wa.document;
  var dlg = function () { return da.querySelector('[role=alertdialog]'); };
  var btns = da.querySelectorAll('.row > button');
  r.ad = { role: dlg() && dlg().getAttribute('role'), modal: dlg() && dlg().getAttribute('aria-modal'), labelled: !!(dlg() && da.getElementById(dlg().getAttribute('aria-labelledby'))), described: !!(dlg() && da.getElementById(dlg().getAttribute('aria-describedby'))) };
  r.ad.focusOnCancel = da.activeElement && da.activeElement.textContent;
  r.ad.noClose = !dlg().querySelector('.gds-dialog-x');
  da.querySelector('.gds-overlay').dispatchEvent(new wa.PointerEvent('pointerdown', { bubbles: true }));
  await wait();
  r.ad.openAfterScrim = !!dlg();
  key(wa, dlg(), 'Escape'); await wait();
  r.ad.closedByEscape = !dlg();
  btns[0].focus(); btns[0].click(); await wait();
  r.ad.reopened = !!dlg();
  dlg().querySelector('.gds-btn--secondary').click(); await wait();
  r.ad.closedByCancel = !dlg();
  r.ad.focusReturned = da.activeElement === btns[0];
  btns[0].click(); await wait();
  var act = dlg().querySelector('.gds-btn--danger');
  act.click(); await wait(100);
  r.ad.busy = { spinner: !!act.querySelector('.gds-spinner'), disabled: act.disabled, stillOpen: !!dlg() };
  key(wa, dlg(), 'Escape'); await wait(20);
  r.ad.escapeIgnoredWhileBusy = !!dlg();
  await wait(450);
  r.ad.closedAfterResolve = !dlg();
  btns[1].click(); await wait();
  dlg().querySelector('.gds-btn--danger').click(); await wait(500);
  r.ad.rejected = { open: !!dlg(), error: (dlg().querySelector('.gds-ad-error') || {}).textContent, role: dlg().querySelector('.gds-ad-error') && dlg().querySelector('.gds-ad-error').getAttribute('role'), focusOnCancel: da.activeElement.textContent, retryEnabled: !dlg().querySelector('.gds-btn--danger').disabled };

  var wh = frame('HoverCard'), dh = wh.document, t1 = dh.getElementById('hc1'), box = t1.parentNode;
  var card = function () { return dh.querySelectorAll('.gds-hovercard').length; };
  var base = card();
  box.dispatchEvent(new wh.PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
  await wait(400);
  r.hc = { beforeDelay: card() - base };
  await wait(350);
  r.hc.afterOpenDelay = card() - base;
  r.hc.describedby = !!t1.getAttribute('aria-describedby');
  box.dispatchEvent(new wh.PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse' }));
  await wait(150);
  box.dispatchEvent(new wh.PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
  await wait(400);
  r.hc.stayedOpenWhenReentered = card() - base;
  box.dispatchEvent(new wh.PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse' }));
  await wait(150);
  r.hc.beforeCloseDelay = card() - base;
  await wait(200);
  r.hc.afterCloseDelay = card() - base;
  t1.focus(); await wait(760);
  r.hc.openOnFocus = card() - base;
  key(wh, t1, 'Escape'); await wait();
  r.hc.escapeCloses = card() - base;
  t1.blur();
  box.dispatchEvent(new wh.PointerEvent('pointerover', { bubbles: true, pointerType: 'touch' }));
  await wait(760);
  r.hc.touchIgnored = card() - base;

  var ws = frame('Stat'), ds = ws.document, st = ds.querySelectorAll('.gds-stat');
  r.stat = {
    count: st.length,
    tones: Array.prototype.map.call(st, function (s) { return (s.querySelector('.gds-badge') || {}).className.replace('gds-badge gds-badge--', ''); }).join(','),
    srDirection: st[0].querySelector('.gds-badge .gds-sr').textContent,
    valueFont: ws.getComputedStyle(st[0].querySelector('.gds-stat-value')).fontVariantNumeric + ' ' + ws.getComputedStyle(st[0].querySelector('.gds-stat-value')).fontWeight
  };

  var wt = frame('Timeline'), dt = wt.document, ol = dt.querySelectorAll('.gds-tl-list');
  var more = dt.querySelector('.gds-tl-more');
  r.tl = { before: ol[0].children.length, compactItems: ol[1].children.length, statusSr: ol[0].querySelector('.gds-sr').textContent };
  var ln = wt.getComputedStyle(ol[1].children[0], '::after');
  r.tl.line = ln.width + ' x ' + ln.height + ' ' + ln.backgroundColor;
  more.click(); await wait();
  r.tl.after = ol[0].children.length; r.tl.expanded = more.getAttribute('aria-expanded'); r.tl.label = more.textContent;

  var wc = frame('ChatThread'), dc = wc.document, ta = dc.querySelector('.gds-chat-input');
  var count = function () { return dc.querySelectorAll('.gds-chat-msg').length; };
  var send = dc.querySelector('.gds-chat-composer .gds-btn--primary');
  var c0 = count();
  r.chat = { initial: c0, sendDisabledEmpty: send.disabled, role: dc.querySelector('.gds-chat-list').getAttribute('role'), days: dc.querySelectorAll('.gds-chat-day').length, grouped: dc.querySelectorAll('.gds-chat-msg.is-grouped').length, ownRight: wc.getComputedStyle(dc.querySelector('.gds-chat-msg.is-own')).alignSelf };
  type(wc, ta, 'Olá'); await wait();
  r.chat.sendEnabled = !send.disabled;
  key(wc, ta, 'Enter', true); await wait();
  r.chat.shiftEnterSends = count() - c0;
  type(wc, ta, 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj'); await wait();
  var cs = wc.getComputedStyle(ta);
  r.chat.maxHeight = ta.offsetHeight + ' of max ' + (20 * 6 + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + 2);
  type(wc, ta, 'Pode ser às 14h'); await wait();
  key(wc, ta, 'Enter'); await wait(400);
  r.chat.enterSends = count() - c0;
  r.chat.cleared = ta.value === '';
  r.chat.lastText = dc.querySelector('.gds-chat-list').lastElementChild.querySelector('.gds-chat-text').textContent;
  r.chat.status = dc.querySelector('.gds-chat-list').lastElementChild.querySelector('.gds-chat-state').getAttribute('aria-label');

  var wk = frame('ChatComposer'), dk = wk.document, tk = dk.querySelector('.gds-chat-input');
  r.composer = { grownTo: tk.offsetHeight, attach: !!dk.querySelector('[aria-label="Anexar arquivo"]') };
  key(wk, tk, 'Enter'); await wait();
  r.composer.sentLine = dk.getElementById('sent').textContent;

  var wb = frame('CodeBlock'), db = wb.document, cb = db.querySelectorAll('.gds-cb');
  var written = null;
  Object.defineProperty(wb.navigator, 'clipboard', { configurable: true, value: { writeText: function (x) { written = x; return Promise.resolve(); } } });
  var cbtn = cb[0].querySelector('.gds-btn');
  r.code = { before: cbtn.textContent, lines: cb[1].querySelectorAll('.gds-cb-line').length, scroll: cb[0].querySelector('.gds-cb-scroll').className.indexOf('gds-scroll') > -1, lineNumbers: cb[1].classList.contains('has-lines') };
  cbtn.click(); await wait(100);
  r.code.after = cbtn.textContent;
  r.code.copied = written && written.slice(0, 20);
  r.code.announced = cb[0].querySelector('[role=status]').textContent;
  await wait(1450);
  r.code.reset = cbtn.textContent;

  var wn = frame('Banner'), dn = wn.document, bn = dn.querySelectorAll('.gds-banner');
  r.banner = { count: bn.length, roles: Array.prototype.map.call(bn, function (b) { return b.getAttribute('role'); }).join(',') };
  bn[0].querySelector('[aria-label=Dispensar]').click(); await wait();
  r.banner.afterDismiss = dn.querySelectorAll('.gds-banner').length;
  return r;
};
