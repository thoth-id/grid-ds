window.__tests = window.__tests || {};

(function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  function labelled(w, label, root) {
    var ls = Array.prototype.filter.call((root || w.document).querySelectorAll('label'), function (l) { return l.textContent === label; });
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
  function errors(root) { return Array.prototype.map.call(root.querySelectorAll('.gds-error'), function (n) { return n.textContent; }); }
  function mount(w, el) {
    var host = w.document.createElement('div');
    w.document.body.appendChild(host);
    var root = w.ReactDOM.createRoot(host);
    root.render(el);
    return { host: host, unmount: function () { root.unmount(); host.remove(); } };
  }
  function submitOf(host) { return host.querySelector('button[type=submit]'); }
  function button(root, text) {
    return Array.prototype.filter.call(root.querySelectorAll('button'), function (b) { return b.textContent === text; })[0];
  }

  window.__tests['form'] = async function () {
    var out = {};
    var w = frame('Form'), d = w.document;
    var nome = labelled(w, 'Nome completo'), email = labelled(w, 'E-mail');
    out.initial_errors = errors(d).length;
    out.initial_summary = !!d.querySelector('.gds-form-summary');

    edit(w, nome, 'A'); await wait();
    out.typing_error = errorOf(w, nome);
    nome.blur(); await wait();
    out.blur_after_change = errorOf(w, nome);
    email.focus(); email.blur(); await wait();
    out.blur_without_change = errorOf(w, email);
    edit(w, nome, 'Ana Souza'); await wait();
    out.live_after_reveal = errorOf(w, nome);

    submitOf(d).click();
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

    edit(w, labelled(w, 'CEP'), '80010000');
    edit(w, labelled(w, 'Cidade'), 'Curitiba');
    edit(w, labelled(w, 'Telefone 1'), '41999998888');
    var termos = d.querySelector('.gds-check-input');
    termos.click(); await wait();
    out.terms_checked = termos.checked;
    out.errors_left = errors(d);

    submitOf(d).click();
    await wait(60);
    out.submitting_locked = submitOf(d).disabled && submitOf(d).classList.contains('is-loading') && !!submitOf(d).querySelector('.gds-spinner') && nome.disabled && termos.disabled;
    await wait(800);
    out.server_field_error = errorOf(w, email);
    out.enabled_again = !submitOf(d).disabled && !nome.disabled;
    out.focused_server_field = d.activeElement === email;

    edit(w, email, 'outra@exemplo.com'); await wait();
    out.server_error_cleared = errorOf(w, email);

    button(d, 'Adicionar telefone').click(); await wait();
    out.list_added = d.querySelectorAll('.phone').length;
    edit(w, labelled(w, 'Telefone 2'), '4133334444');
    button(d, 'Remover').click(); await wait();
    out.list_removed = d.querySelectorAll('.phone').length;
    out.list_kept_value = labelled(w, 'Telefone 1').value;
    edit(w, labelled(w, 'Telefone 1'), '4133334444'); await wait();

    submitOf(d).click();
    await wait(900);
    out.success = !!d.querySelector('.gds-alert--success');
    return out;
  };

  window.__tests['form_values'] = async function () {
    var out = {}, w = frame('Form'), G = w.Grid, h = w.React.createElement;
    var sent = [], counts = {}, api = {};
    var kit = G.createForm({
      nome: 'string',
      endereco: { cep: 'string', cidade: 'string' },
      telefones: [{ tipo: 'string', numero: 'string' }],
      ativo: 'boolean'
    });
    function Counted(p) {
      var f = G.useField(p.name);
      counts[p.name] = (counts[p.name] || 0) + 1;
      return h('input', {
        id: f.id, value: f.value || '', 'data-name': p.name, onBlur: f.onBlur,
        onChange: function (e) { f.setValue(e.target.value); }
      });
    }
    function Grab() { api.form = G.useForm(); return null; }
    var warns = [], realWarn = w.console.warn;
    w.__GRID_DEV = true;
    w.console.warn = function (m) { warns.push(String(m)); };
    var m = mount(w, h(kit.Form, {
      initialValues: { nome: 'Ana', endereco: { cidade: 'Curitiba' }, telefones: [{ tipo: 'celular', numero: '4133334444' }] },
      onSubmit: function (v) { sent.push(JSON.parse(JSON.stringify(v))); }
    },
      h(Grab),
      h(Counted, { name: 'nome' }),
      h(kit.Scope, { name: 'endereco' },
        h(kit.Input.Mask, { name: 'cep', mask: 'cep', label: 'CEP' }),
        h(kit.Input, { name: 'cidade', label: 'Cidade' }),
        h(kit.Input, { name: 'nada', label: 'Nada' })),
      h(kit.Scope, { name: 'endereco' }, function (e) { return h(e.Input, { name: 'cep', label: 'CEP 2' }); }),
      h(kit.List, { name: 'telefones', add: 'Mais' }, function (t, item) {
        return h('div', { className: 'item' },
          h(t.Input, { name: 'numero', label: 'Numero ' + item.index }),
          h('button', { type: 'button', className: 'rm', onClick: item.remove }, 'x'));
      }),
      h(kit.Input.Switch, { name: 'ativo', label: 'Ativo' }),
      h(Counted, { name: 'fora' }),
      h(kit.Submit, null, 'Enviar'),
      h(kit.Reset, null, 'Limpar')));
    await wait(100);
    var host = m.host;
    out.dev_warning = warns.filter(function (x) { return x.indexOf('"nada"') >= 0; }).length;
    out.no_warning_for_valid = warns.filter(function (x) { return x.indexOf('"cep"') >= 0 || x.indexOf('"cidade"') >= 0 || x.indexOf('"numero"') >= 0; }).length;

    edit(w, labelled(w, 'CEP', host), '80010000');
    var a = host.querySelector('[data-name=nome]');
    var beforeOther = counts.fora || 0, beforeNome = counts.nome;
    ['An', 'Ana', 'Ana M', 'Ana Ma', 'Ana Maria'].forEach(function (x) { edit(w, a, x); });
    await wait(80);
    out.rerender_own = counts.nome - beforeNome;
    out.rerender_other = (counts.fora || 0) - beforeOther;

    edit(w, labelled(w, 'Numero 0', host), '41999998888');
    button(host, 'Mais').click();
    await wait();
    edit(w, labelled(w, 'Numero 1', host), '1132221111');
    submitOf(host).click(); await wait(100);
    out.submitted = sent[0];
    out.item_count = host.querySelectorAll('.item').length;

    host.querySelectorAll('.rm')[0].click(); await wait();
    out.after_remove_value = labelled(w, 'Numero 0', host) && labelled(w, 'Numero 0', host).value;
    submitOf(host).click(); await wait(100);
    out.submitted_after_remove = sent[1] && sent[1].telefones;

    api.form.setValue('endereco.cidade', 'Londrina'); await wait();
    out.set_value = labelled(w, 'Cidade', host).value;
    button(host, 'Limpar').click(); await wait(100);
    out.reset_nome = host.querySelector('[data-name=nome]').value;
    out.reset_cidade = labelled(w, 'Cidade', host).value;
    out.reset_items = host.querySelectorAll('.item').length;
    out.reset_cep = labelled(w, 'CEP', host).value;
    m.unmount();
    w.console.warn = realWarn;
    w.__GRID_DEV = false;
    var quiet = [];
    w.console.warn = function (m) { quiet.push(m); };
    var q = mount(w, h(kit.Form, { onSubmit: function () {} }, h(kit.Input, { name: 'nada', label: 'Nada' })));
    await wait(80);
    out.prod_silent = quiet.length;
    q.unmount();
    w.console.warn = realWarn;
    delete w.__GRID_DEV;
    return out;
  };

  window.__tests['form_rules'] = async function () {
    var out = {}, w = frame('Form'), G = w.Grid, h = w.React.createElement;
    var sent = [];
    var server = false;
    var m = mount(w, h(G.Form, {
      initialValues: { senha: '', conf: '', usuario: '' },
      validate: function (v) { return v.conf && v.conf !== v.senha ? { conf: 'As senhas diferem' } : undefined; },
      onSubmit: function (v) {
        sent.push(v);
        if (server) return { fieldErrors: { usuario: 'Em uso' }, formError: 'Falhou' };
      }
    },
      h(G.Form.Error),
      h(G.Input.Password, { name: 'senha', label: 'Senha', required: true, minLength: 4 }),
      h(G.Input.Password, { name: 'conf', label: 'Confirmar' }),
      h(G.Input, {
        name: 'usuario', label: 'Usuario',
        validate: function (v) { return new Promise(function (r) { setTimeout(function () { r(v === 'admin' ? 'Indisponivel' : true); }, 200); }); }
      }),
      h(G.Input.Email, { name: 'mail', label: 'Mail' }),
      h(G.Form.Submit, null, 'Enviar')));
    await wait(100);
    var host = m.host, senha = labelled(w, 'Senha', host), conf = labelled(w, 'Confirmar', host), user = labelled(w, 'Usuario', host), mail = labelled(w, 'Mail', host);
    edit(w, senha, 'ab'); await wait();
    out.no_error_while_typing = errorOf(w, senha);
    senha.blur(); await wait();
    out.min_length = errorOf(w, senha);
    edit(w, senha, 'abcd'); await wait();
    edit(w, conf, 'abcx'); conf.blur(); await wait();
    out.cross_field = errorOf(w, conf);
    edit(w, senha, 'abcx'); await wait();
    out.cross_field_fixed = errorOf(w, conf);

    edit(w, user, 'admin');
    await wait(100);
    out.not_checking_before_reveal = !host.querySelector('.gds-hint');
    user.blur(); await wait(50);
    out.checking = host.querySelector('.gds-hint') && host.querySelector('.gds-hint').textContent;
    await wait(400);
    out.async_error = errorOf(w, user);
    edit(w, user, 'novo'); user.blur(); await wait(450);
    out.async_ok = errorOf(w, user);
    edit(w, user, 'maria'); edit(w, user, 'mari'); edit(w, user, 'admin'); user.blur();
    edit(w, user, 'novo9'); user.blur();
    await wait(600);
    out.async_latest_wins = errorOf(w, user);

    edit(w, mail, 'nope'); mail.blur(); await wait();
    out.format_error = errorOf(w, mail);
    submitOf(host).click(); await wait(300);
    out.blocked_by_format = sent.length === 0 && w.document.activeElement === mail;
    edit(w, mail, 'a@b.co'); await wait();
    out.format_fixed = errorOf(w, mail);
    server = true;
    submitOf(host).click(); await wait(300);
    out.sent_values = sent[0];
    out.server_field = errorOf(w, user);
    out.server_form = !!host.querySelector('.gds-form-error');
    out.server_focus = w.document.activeElement === user;
    out.summary_hidden = !host.querySelector('.gds-form-summary');
    m.unmount();
    return out;
  };

  window.__tests['form_submit'] = async function () {
    var out = {}, w = frame('Form'), G = w.Grid, h = w.React.createElement;
    var sent = [], api = {};
    function Grab() { api.form = G.useForm(); return null; }
    var m = mount(w, h(G.Form, { initialValues: { code: '' }, onSubmit: function (v) { sent.push(v.code); } },
      h(Grab),
      h(G.Input, { name: 'code', label: 'Codigo', validate: function () { return new Promise(function (r) { setTimeout(function () { r(true); }, 200); }); } }),
      h(G.Form.Submit, null, 'Enviar')));
    await wait(100);
    var code = labelled(w, 'Codigo', m.host), go = submitOf(m.host);
    edit(w, code, 'abc'); await wait(20);
    go.click(); await wait(60);
    out.validating_locked = code.disabled && go.disabled;
    edit(w, code, 'xyz'); await wait(300);
    out.submits_snapshot = sent.join(',');
    edit(w, code, 'def'); await wait(20);
    go.click(); await wait(60);
    api.form.reset(); await wait(300);
    out.reset_during_validation = sent.length === 1 && !labelled(w, 'Codigo', m.host).disabled && labelled(w, 'Codigo', m.host).value === '';
    m.unmount();

    var three = mount(w, h(G.Form, { onSubmit: function () {} },
      h(G.Input, { name: 'a', label: 'A', required: true }),
      h(G.Input, { name: 'b', label: 'B', required: true }),
      h(G.Input.Select, { name: 'c', label: 'C', required: true, options: [{ value: 'x', label: 'X' }] }),
      h(G.Form.Submit, null, 'Enviar')));
    await wait(50);
    submitOf(three.host).click(); await wait(80);
    out.summary_three = three.host.querySelectorAll('.gds-form-summary a').length;
    out.summary_focus = w.document.activeElement === labelled(w, 'A', three.host);
    three.unmount();

    var two = mount(w, h(G.Form, { onSubmit: function () {} },
      h(G.Input, { name: 'a', label: 'A', required: true }),
      h(G.Input, { name: 'b', label: 'B', required: true }),
      h(G.Form.Submit, null, 'Enviar')));
    await wait(50);
    submitOf(two.host).click(); await wait(80);
    out.summary_two = two.host.querySelectorAll('.gds-form-summary').length;
    two.unmount();

    var thrown = mount(w, h(G.Form, { onSubmit: function () { throw new Error('x'); } },
      h(G.Input, { name: 'a', label: 'A' }), h(G.Form.Submit, null, 'Enviar')));
    await wait(50);
    submitOf(thrown.host).click(); await wait(100);
    out.generic_error = !!thrown.host.querySelector('.gds-form-summary');
    thrown.unmount();

    var alone = mount(w, h(G.Input, { name: 'solo', label: 'Solo', defaultValue: 'x' }));
    await wait(50);
    out.standalone = labelled(w, 'Solo', alone.host).value;
    alone.unmount();
    return out;
  };

  window.__tests['form_schema'] = async function () {
    var out = {}, w = frame('Form'), G = w.Grid, h = w.React.createElement;
    var sent = [];
    var fake = {
      '~standard': {
        version: 1, vendor: 'fake',
        validate: function (v) {
          var issues = [];
          if (!v.nome || v.nome.length < 3) issues.push({ message: 'Nome curto', path: ['nome'] });
          (v.telefones || []).forEach(function (t, i) { if (!t.numero) issues.push({ message: 'Falta numero', path: ['telefones', { key: i }, 'numero'] }); });
          if (v.nome === 'root') issues.push({ message: 'Erro geral' });
          return issues.length ? Promise.resolve({ issues: issues }) : { value: Object.assign({ parsed: true }, v) };
        }
      }
    };
    var kit = G.createForm(fake);
    var m = mount(w, h(kit.Form, { initialValues: { telefones: [{ numero: '' }] }, onSubmit: function (v) { sent.push(v); } },
      h(kit.Input, { name: 'nome', label: 'Nome' }),
      h(kit.List, { name: 'telefones' }, function (t) { return h(t.Input, { name: 'numero', label: 'Fone' }); }),
      h(kit.Submit, null, 'Enviar')));
    await wait(100);
    var nome = labelled(w, 'Nome', m.host), fone = labelled(w, 'Fone', m.host);
    submitOf(m.host).click(); await wait(150);
    out.schema_errors = [errorOf(w, nome), errorOf(w, fone)];
    out.schema_focus = w.document.activeElement === nome;
    edit(w, nome, 'Ana'); edit(w, fone, '4199'); await wait(450);
    out.schema_cleared = [errorOf(w, nome), errorOf(w, fone)];
    submitOf(m.host).click(); await wait(150);
    out.schema_sent = sent[0];
    edit(w, nome, 'root'); await wait(50);
    submitOf(m.host).click(); await wait(150);
    out.schema_root_issue = !!m.host.querySelector('.gds-form-summary') && m.host.querySelector('.gds-form-summary').textContent;
    m.unmount();

    var json = JSON.parse('{"nome":{"type":"string","required":true,"minLength":3},"idade":{"type":"number","min":18},"email":{"type":"string","pattern":"^[a-z]+@"},"tels":[{"numero":"string"}]}');
    var jk = G.createForm(json);
    var jm = mount(w, h(jk.Form, { onSubmit: function (v) { sent.push(v); } },
      h(jk.Input, { name: 'nome', label: 'N' }),
      h(jk.Input.Number, { name: 'idade', label: 'Idade' }),
      h(jk.Input, { name: 'email', label: 'Email' }),
      h(jk.Submit, null, 'Enviar')));
    await wait(50);
    edit(w, labelled(w, 'N', jm.host), 'Ab');
    edit(w, labelled(w, 'Email', jm.host), 'A@b.co');
    submitOf(jm.host).click(); await wait(100);
    out.json_errors = errors(jm.host);
    jm.unmount();
    return out;
  };
  window.__tests['form_robust'] = async function () {
    var out = {}, w = frame('Form'), G = w.Grid, h = w.React.createElement;
    var realErr = w.console.error, logged = [];
    w.console.error = function (m) { logged.push(String(m)); };

    var boom = true, kit = G.createForm({ '~standard': { version: 1, vendor: 'fake', validate: function (v) {
      if (boom) throw new Error('std boom');
      return { value: v };
    } } });
    var m = mount(w, h(kit.Form, { onSubmit: function () {} },
      h(kit.Input, { name: 'a', label: 'A' }), h(kit.Submit, null, 'Enviar')));
    await wait(100);
    submitOf(m.host).click(); await wait(100);
    out.throw_unlocks = !submitOf(m.host).disabled && !submitOf(m.host).classList.contains('is-loading') && !labelled(w, 'A', m.host).disabled;
    out.throw_message = !!m.host.querySelector('.gds-form-summary');
    out.throw_logged = logged.length > 0;
    m.unmount();

    var m2 = mount(w, h(G.Form, { onSubmit: function () {}, validate: function () { throw new Error('v boom'); } },
      h(G.Input, { name: 'a', label: 'A' }), h(G.Form.Submit, null, 'Enviar')));
    await wait(100);
    submitOf(m2.host).click(); await wait(100);
    out.validate_throw_unlocks = !submitOf(m2.host).disabled && !!m2.host.querySelector('.gds-form-summary');
    m2.unmount();

    var phones = G.createForm({ '~standard': { version: 1, vendor: 'fake', validate: function (v) {
      var issues = [];
      (v.telefones || []).forEach(function (t, i) { if (!t.numero) issues.push({ message: 'Falta numero', path: ['telefones', i, 'numero'] }); });
      return issues.length ? { issues: issues } : { value: v };
    } } });
    var checks = [];
    var m3 = mount(w, h(phones.Form, {
      initialValues: { telefones: [{ numero: '' }, { numero: '123' }, { numero: '456' }] },
      onSubmit: function () {},
      validate: function (v) { return v.telefones && v.telefones.length === 3 ? { 'telefones[2].numero': 'Muitos' } : undefined; }
    },
      h(phones.List, { name: 'telefones' }, function (t, item) {
        return h('div', { className: 'item' },
          h(t.Input, {
            name: 'numero', label: 'Fone ' + item.index,
            validate: function (v) { checks.push(v); return new Promise(function (r) { setTimeout(function () { r(v === 'x' ? 'Ruim' : true); }, 50); }); }
          }),
          h('button', { type: 'button', className: 'rm', onClick: item.remove }, 'x'));
      }),
      h(phones.Submit, null, 'Enviar')));
    await wait(150);
    submitOf(m3.host).click(); await wait(300);
    out.item0_error = errorOf(w, labelled(w, 'Fone 0', m3.host));
    out.item2_form_error = errorOf(w, labelled(w, 'Fone 2', m3.host));
    var rm = m3.host.querySelectorAll('.rm')[0];
    rm.click(); rm.click(); await wait(200);
    out.double_click_items = m3.host.querySelectorAll('.item').length;
    out.after_remove_item0 = errorOf(w, labelled(w, 'Fone 0', m3.host));
    out.after_remove_form_error = errorOf(w, labelled(w, 'Fone 1', m3.host));

    var second = labelled(w, 'Fone 1', m3.host);
    edit(w, second, 'x');
    m3.host.querySelectorAll('.rm')[0].click();
    await wait(500);
    var moved = labelled(w, 'Fone 0', m3.host);
    moved.focus(); moved.blur(); await wait(100);
    out.shift_checked = checks.indexOf('x') >= 0;
    out.shift_error = errorOf(w, moved);
    out.shift_not_stuck = !m3.host.querySelector('.gds-hint');
    m3.unmount();
    w.console.error = realErr;

    var api = {};
    function Grab() { api.form = G.useForm(); return null; }
    var m4 = mount(w, h(G.Form, { onSubmit: function () {} },
      h(Grab),
      h(G.Input, { name: 'a', label: 'A', required: true }),
      h(G.Input, { name: 'b', label: 'B', required: true })));
    await wait(100);
    api.form.submit(); await wait(150);
    out.programmatic_focus = w.document.activeElement === labelled(w, 'A', m4.host);
    m4.unmount();
    return out;
  };
})();

window.__tests['form_files'] = async function () {
  var out = {};
  var w = frame('Form'), G = w.Grid, h = w.React.createElement, got = null;
  var host = w.document.createElement('div');
  w.document.body.appendChild(host);
  var root = w.ReactDOM.createRoot(host);
  root.render(h(G.Form, { onSubmit: function (v) { got = v; } },
    h(G.Input.File, { name: 'docs', label: 'Docs', multiple: true, accept: ['.pdf'] }),
    h(G.Input.File, { name: 'avatar', label: 'Avatar', accept: ['image/*'] }),
    h(G.Form.Submit, null, 'Send')));
  await new Promise(function (r) { setTimeout(r, 80); });
  var inputs = host.querySelectorAll('input[type=file]');
  function pick(el, files) {
    var dt = new w.DataTransfer();
    files.forEach(function (f) { dt.items.add(f); });
    el.files = dt.files;
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
  }
  pick(inputs[0], [new w.File(['a'], 'a.pdf', { type: 'application/pdf' })]);
  pick(inputs[1], [new w.File(['b'], 'b.png', { type: 'image/png' })]);
  await new Promise(function (r) { setTimeout(r, 80); });
  host.querySelector('button[type=submit]').click();
  await new Promise(function (r) { setTimeout(r, 150); });
  out.submitted = !!got;
  out.docs = got && Array.isArray(got.docs) ? got.docs.map(function (f) { return f.name; }).join(',') : String(got && got.docs);
  out.avatar = got && got.avatar ? got.avatar.name : null;
  root.unmount(); host.remove();
  if (out.docs !== 'a.pdf' || out.avatar !== 'b.png') throw new Error('file values not submitted: ' + JSON.stringify(out));
  return out;
};
