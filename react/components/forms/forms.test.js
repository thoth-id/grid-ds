window.__tests = window.__tests || {};

window.__tests['form'] = async function () {
  var out = {};
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  function labelled(w, label) {
    var ls = Array.prototype.filter.call(w.document.querySelectorAll('label'), function (l) { return l.textContent === label; });
    return ls[0] && w.document.getElementById(ls[0].htmlFor);
  }
  function edit(w, el, text) {
    el.focus();
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, text);
    el.dispatchEvent(new w.InputEvent('input', { bubbles: true, inputType: 'insertText' }));
  }
  function errorOf(w, el) {
    var d = el && el.getAttribute('aria-describedby'), n = d && w.document.getElementById(d);
    return n && n.classList.contains('gds-error') ? n.textContent : null;
  }
  function errors(w) { return Array.prototype.map.call(w.document.querySelectorAll('.gds-error'), function (n) { return n.textContent; }); }
  function submitBtn(w) { return w.document.querySelector('button[type=submit]'); }

  var w = frame('Form'), d = w.document;
  var nome = labelled(w, 'Nome completo'), email = labelled(w, 'E-mail');
  out.initial_errors = errors(w).length;
  out.initial_summary = !!d.querySelector('.gds-form-summary');

  edit(w, nome, 'A'); await wait();
  out.typing_error = errorOf(w, nome);
  nome.blur(); await wait();
  out.blur_after_change = errorOf(w, nome);
  email.focus(); email.blur(); await wait();
  out.blur_without_change = errorOf(w, email);
  edit(w, nome, 'Ana Souza'); await wait();
  out.live_after_reveal = errorOf(w, nome);

  submitBtn(w).click();
  await wait(100);
  out.focused_first_invalid = d.activeElement === email;
  out.summary = !!d.querySelector('.gds-form-summary[role=alert]');
  var links = d.querySelectorAll('.gds-form-summary a');
  out.summary_links = links.length;
  out.summary_title = d.querySelector('.gds-form-summary .gds-alert-title').textContent;
  out.email_error = errorOf(w, email);
  links[links.length - 1].click(); await wait();
  out.link_focuses = d.activeElement.id === links[links.length - 1].getAttribute('href').slice(1);

  edit(w, email, 'ana@exemplo'); await wait();
  out.live_after_submit = errorOf(w, email);
  edit(w, email, 'ana@exemplo.com'); await wait();
  out.fixed = errorOf(w, email);

  edit(w, labelled(w, 'CPF'), '52998224725');
  edit(w, labelled(w, 'Telefone'), '41999998888');
  var plano = labelled(w, 'Plano');
  plano.click(); await wait();
  d.querySelector('[role=option]').click(); await wait();
  var termos = d.querySelector('.gds-check-input');
  termos.click(); await wait();
  out.terms_checked = termos.checked;
  out.errors_left = errors(w);

  submitBtn(w).click();
  await wait(60);
  out.submitting_disabled = submitBtn(w).disabled && submitBtn(w).classList.contains('is-loading') && !!submitBtn(w).querySelector('.gds-spinner') && nome.disabled && termos.disabled;
  await wait(800);
  out.server_field_error = errorOf(w, email);
  out.enabled_again = !submitBtn(w).disabled && !nome.disabled;
  out.focused_server_field = d.activeElement === email;

  edit(w, email, 'outra@exemplo.com'); await wait();
  out.server_error_cleared = errorOf(w, email);
  submitBtn(w).click();
  await wait(900);
  out.success = !!d.querySelector('.gds-alert--success');

  var G = w.Grid, R = w.React, hh = R.createElement, host = d.createElement('div'), sent = [], api = {};
  d.body.appendChild(host);
  var root = w.ReactDOM.createRoot(host);
  function Grab() { api.ctx = G.useFormContext(); return null; }
  root.render(hh(G.Form, { initialValues: { code: '' }, onSubmit: function (v) { sent.push(v.code); } },
    hh(Grab),
    hh(G.FormField, { name: 'code', label: 'Codigo', rules: { validate: function () { return new Promise(function (r) { setTimeout(function () { r(true); }, 200); }); } } }, hh(G.Input)),
    hh(G.FormSubmit, null, 'Enviar')));
  await wait(100);
  var code = labelled(w, 'Codigo'), go = host.querySelector('button[type=submit]');
  edit(w, code, 'abc'); await wait(20);
  go.click();
  await wait(60);
  out.validating_disabled = code.disabled && go.disabled;
  edit(w, code, 'xyz');
  await wait(300);
  out.submits_validated_snapshot = sent.join(',');
  edit(w, code, 'def'); await wait(20);
  go.click();
  await wait(60);
  api.ctx.reset();
  await wait(300);
  out.reset_during_validation = sent.length === 1 && !code.disabled && code.value === '';
  root.unmount();
  host.remove();

  w = frame('FormField'); d = w.document;
  var user = labelled(w, 'Nome de usuário');
  out.async_initial = errorOf(w, user);
  user.focus();
  edit(w, user, 'adm'); await wait(100);
  edit(w, user, 'admi'); await wait(100);
  edit(w, user, 'admin');
  user.blur();
  await wait(100);
  out.async_checking = d.querySelector('.gds-hint') && d.querySelector('.gds-hint').textContent;
  await wait(600);
  out.async_error = errorOf(w, user); 
  edit(w, user, 'novo123'); user.blur();
  await wait(700);
  out.async_ok = errorOf(w, user);
  edit(w, user, 'maria'); user.blur();
  edit(w, user, 'mari'); user.blur();
  edit(w, user, 'novo9'); user.blur();
  await wait(900);
  out.async_latest_wins = errorOf(w, user);
  edit(w, user, 'Maria'); await wait(10);
  out.pattern_rule = errorOf(w, user);

  user = labelled(w, 'Nome de usuário');
  d.querySelector('button.gds-btn--ghost, button.gds-btn--secondary:not([type=submit])').click();
  await wait(60);
  out.reset_value = user.value;
  out.reset_error = errorOf(w, user);

  w = frame('FormError'); d = w.document;
  await wait(200);
  out.form_error = d.querySelector('.gds-form-error') && d.querySelector('.gds-form-error').textContent;
  out.form_submit_loading = frame('FormSubmit').document.querySelector('button').classList.contains('is-loading');
  out.form_error_once = d.querySelectorAll('.gds-alert').length;
  return out;
};
