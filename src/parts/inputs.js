// @exports FileInput, DownloadButton, NumberInput, MultiSelect

function inputsSize(b) {
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB';
  return (b / 1048576).toFixed(1) + ' MB';
}

function inputsAccepts(file, accept) {
  if (!accept) return true;
  var name = file.name.toLowerCase(), type = (file.type || '').toLowerCase();
  return accept.split(',').some(function (t) {
    t = t.trim().toLowerCase();
    if (!t) return false;
    if (t.charAt(0) === '.') return name.slice(-t.length) === t;
    if (t.slice(-2) === '/*') return type.indexOf(t.slice(0, -1)) === 0;
    return type === t;
  });
}

function inputsSameFile(a, b) { return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified; }

function FileInput(p) {
  var t = useT();
  var auto = useId(), id = p.id || auto;
  var fs = useControlled(p.files, p.defaultFiles || []), files = fs[0], setFiles = fs[1];
  var rs = useState([]), rejected = rs[0], setRejected = rs[1];
  var os = useState(false), over = os[0], setOver = os[1];
  var input = useRef(null);
  var compact = p.variant === 'button';
  var prog = p.progress || {};
  var desc = (p.error || p.hint) ? id + '-d' : undefined;

  function commit(next) { setFiles(next); if (p.onChange) p.onChange(next); }

  function add(list) {
    if (p.disabled) return;
    var base = p.multiple ? files.slice() : [];
    var limit = p.multiple ? p.maxFiles : 1;
    var bad = [], added = 0;
    Array.prototype.slice.call(list).forEach(function (f) {
      if (!inputsAccepts(f, p.accept)) bad.push(t('fileInput.rejectType', { name: f.name }));
      else if (p.maxSize != null && f.size > p.maxSize) bad.push(t('fileInput.rejectSize', { name: f.name, size: inputsSize(p.maxSize) }));
      else if (base.some(function (x) { return inputsSameFile(x, f); })) return;
      else if (limit != null && base.length >= limit) bad.push(limit === 1 ? t('fileInput.rejectOne', { name: f.name }) : t('fileInput.rejectLimit', { name: f.name, n: limit }));
      else { base.push(f); added++; }
    });
    setRejected(bad);
    if (added) commit(base);
  }
  function removeAt(i) {
    setRejected([]);
    commit(files.filter(function (f, k) { return k !== i; }));
  }
  function browse() { if (input.current) input.current.click(); }
  function hasFiles(e) { return Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0; }

  var native = h('input', {
    type: 'file', ref: input, className: 'gds-file-native', tabIndex: -1, 'aria-hidden': true,
    accept: p.accept, multiple: p.multiple, disabled: p.disabled,
    onChange: function (e) { var l = Array.prototype.slice.call(e.target.files); e.target.value = ''; add(l); }
  });

  var top;
  if (compact) {
    var label = !files.length ? t('fileInput.none') : files.length === 1 ? files[0].name : t('fileInput.count', { n: files.length });
    top = h('div', { className: 'gds-file-btn' },
      native,
      h(Button, { id: id, icon: 'upload', disabled: p.disabled, onClick: browse, 'aria-describedby': desc }, t(p.multiple ? 'fileInput.chooseMany' : 'fileInput.chooseOne')),
      h('span', { className: cx('gds-file-btn-name', !files.length && 'is-empty'), title: label }, label),
      files.length > 0 && h(IconButton, {
        icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled,
        'aria-label': files.length === 1 ? t('fileInput.remove', { name: files[0].name }) : t('fileInput.removeAll'),
        onClick: function () { setRejected([]); commit([]); }
      }));
  } else {
    top = h('div', {
      className: cx('gds-drop', over && 'is-over', p.disabled && 'is-disabled'),
      onDragEnter: function (e) { if (p.disabled || !hasFiles(e)) return; e.preventDefault(); setOver(true); },
      onDragOver: function (e) { if (p.disabled || !hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; setOver(true); },
      onDragLeave: function (e) { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); },
      onDrop: function (e) { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }
    },
      native,
      h(Icon, { name: 'upload', className: 'gds-drop-icon' }),
      h('div', { className: 'gds-drop-text' }, t('fileInput.drop') + ' ',
        h('button', { type: 'button', id: id, className: 'gds-drop-browse', disabled: p.disabled, onClick: browse, 'aria-describedby': desc }, t('fileInput.browse'))));
  }

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    top,
    rejected.length > 0 && h('div', { className: 'gds-file-rejected gds-error', role: 'alert' },
      rejected.map(function (m, i) { return h('p', { key: i }, m); })),
    !compact && files.length > 0 && h('ul', { className: 'gds-files', 'aria-label': t('fileInput.list') }, files.map(function (f, i) {
      var st = prog[f.name], busy = st && (st.status === 'uploading' || (!st.status && st.value != null));
      return h('li', { key: f.name + i, className: 'gds-file' },
        h(Icon, { name: 'description', className: 'gds-file-icon' }),
        h('span', { className: 'gds-file-name', title: f.name }, f.name),
        h('span', { className: 'gds-file-size gds-mono' }, inputsSize(f.size)),
        st && h('span', { className: cx('gds-file-status', st.status === 'done' && 'is-done', st.status === 'error' && 'is-error') },
          busy && st.value != null && h('span', { className: 'gds-mono gds-tnum' }, Math.round(st.value) + '%'),
          st.status === 'done' && [h(Icon, { key: 'i', name: 'check' }), st.message || t('fileInput.uploaded')],
          st.status === 'error' && (st.message || t('fileInput.failed'))),
        h(IconButton, { icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled, 'aria-label': t('fileInput.remove', { name: f.name }), onClick: function () { removeAt(i); } }),
        busy && h(Progress, { className: 'gds-file-bar', value: st.value, label: t('fileInput.uploading', { name: f.name }) }));
    })));
}

function inputsSave(data, filename) {
  var url = typeof data === 'string' ? data : URL.createObjectURL(data);
  var a = document.createElement('a');
  a.href = url;
  a.download = filename || '';
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof data !== 'string') setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

function DownloadButton(p) {
  var t = useT();
  var auto = useId();
  var ss = useState('idle'), status = ss[0], setStatus = ss[1];
  var alive = useRef(true), timer = useRef(0);
  useEffect(function () {
    alive.current = true;
    return function () { alive.current = false; clearTimeout(timer.current); };
  }, []);

  function finish() {
    setStatus('done');
    clearTimeout(timer.current);
    timer.current = setTimeout(function () { if (alive.current) setStatus('idle'); }, 2000);
  }
  function run() {
    if (status === 'working') return;
    if (p.onDownload) {
      setStatus('working');
      Promise.resolve().then(p.onDownload).then(function (data) {
        if (data != null) inputsSave(data, p.filename);
        if (alive.current) finish();
      }, function () { if (alive.current) setStatus('error'); });
    } else if (p.href) {
      inputsSave(p.href, p.filename);
      finish();
    }
  }

  var working = status === 'working', pr = p.progress;
  var label = status === 'done' ? t('download.done') : status === 'error' ? t('download.retry') : working && pr != null ? t('download.progress', { n: Math.round(pr) }) : (p.children || t('download.label'));
  return h('span', { className: cx('gds-dl', p.className) },
    h(Button, {
      variant: p.variant, size: p.size, disabled: p.disabled, loading: working, onClick: run,
      icon: status === 'done' ? 'check' : status === 'error' ? 'refresh' : 'download',
      className: 'gds-dl-btn', 'aria-describedby': status === 'error' ? auto + '-e' : undefined
    },
      h('span', null, label),
      status === 'idle' && p.sizeLabel && h('span', { className: 'gds-dl-size gds-mono' }, p.sizeLabel),
      working && pr != null && h('span', { className: 'gds-dl-bar', 'aria-hidden': true, style: { width: Math.max(0, Math.min(100, pr)) + '%' } })),
    status === 'error' && h('span', { id: auto + '-e', className: 'gds-error', role: 'alert' }, p.errorText || t('download.failed')),
    h('span', { className: 'gds-sr', 'aria-live': 'polite' }, status === 'done' ? t('download.done') : ''));
}

function inputsDecimals(n) {
  var m = String(n).match(/(?:\.(\d+))?(?:e-(\d+))?$/);
  return (m[1] ? m[1].length : 0) + (m[2] ? +m[2] : 0);
}

function inputsSeps(locale) {
  var seps = { dec: '.', group: ',' };
  new Intl.NumberFormat(locale).formatToParts(1000000.1).forEach(function (x) {
    if (x.type === 'decimal') seps.dec = x.value;
    else if (x.type === 'group') seps.group = x.value;
  });
  return seps;
}

function inputsParse(text, seps) {
  var s = text.replace(/[\s  ]/g, '');
  if (!s) return null;
  if (s.indexOf(seps.dec) >= 0) s = s.split(seps.group).join('').replace(seps.dec, '.');
  else if (seps.group === '.') { if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.split('.').join(''); }
  else s = s.split(seps.group).join('');
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}

function NumberInput(p) {
  var t = useT();
  var auto = useId(), id = p.id || auto;
  var step = p.step || 1, locale = useLocale(p.locale) || 'en-US';
  var digits = p.precision != null ? p.precision : inputsDecimals(step);
  var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  var seps = inputsSeps(locale);
  function fmt(n) {
    if (n == null) return '';
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: p.precision != null ? p.precision : 0,
      maximumFractionDigits: p.precision != null ? p.precision : Math.max(digits, 10)
    }).format(n);
  }
  var ts = useState(function () { return fmt(value); }), text = ts[0], setText = ts[1];
  var editing = useRef(false), cur = useRef(value), input = useRef(null), delay = useRef(0), tick = useRef(0);
  cur.current = value;
  useEffect(function () { if (!editing.current) setText(fmt(value)); }, [value, locale, p.precision, step]);
  useEffect(function () { return stop; }, []);

  function clampv(n) {
    if (p.min != null) n = Math.max(p.min, n);
    if (p.max != null) n = Math.min(p.max, n);
    return n;
  }
  function snap(n) { return +n.toFixed(digits); }
  function emit(n) {
    if (n === cur.current) return false;
    cur.current = n;
    setValue(n);
    if (p.onChange) p.onChange(n);
    return true;
  }
  function stepBy(k) {
    var n = clampv(snap((cur.current == null ? 0 : cur.current) + k * step));
    var changed = emit(n);
    setText(fmt(n));
    return changed;
  }
  function stop() { clearTimeout(delay.current); clearInterval(tick.current); }
  function start(dir, e) {
    if (e.button !== 0 || p.disabled || p.readOnly) return;
    if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId);
    if (input.current) input.current.focus();
    stop();
    stepBy(dir);
    delay.current = setTimeout(function () {
      tick.current = setInterval(function () { if (!stepBy(dir)) stop(); }, 60);
    }, 400);
  }
  function onText(e) {
    var t = e.target.value, n = inputsParse(t, seps);
    setText(t);
    if (n === null) emit(null);
    else if (!isNaN(n)) emit(n);
  }
  function onBlur() {
    editing.current = false;
    var n = inputsParse(text, seps);
    if (n === null) { emit(null); setText(''); }
    else if (isNaN(n)) setText(fmt(cur.current));
    else {
      n = clampv(p.precision != null ? snap(n) : n);
      emit(n);
      setText(fmt(n));
    }
  }
  function onKey(e) {
    if (p.readOnly || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'PageUp' || k === 'PageDown') {
      e.preventDefault();
      stepBy((k === 'ArrowUp' || k === 'PageUp' ? 1 : -1) * (k.charAt(0) === 'P' ? 10 : 1));
    } else if ((k === 'Home' && p.min != null) || (k === 'End' && p.max != null)) {
      e.preventDefault();
      var n = k === 'Home' ? p.min : p.max;
      emit(n);
      setText(fmt(n));
    }
  }

  var atMin = value != null && p.min != null && value <= p.min;
  var atMax = value != null && p.max != null && value >= p.max;
  function stepper(dir, icon, label, off) {
    return h(IconButton, {
      icon: icon, 'aria-label': label, className: 'gds-num-btn', tabIndex: -1, disabled: p.disabled,
      'aria-disabled': off || p.readOnly || undefined,
      onMouseDown: function (e) { e.preventDefault(); },
      onPointerDown: function (e) { start(dir, e); },
      onPointerUp: stop, onPointerCancel: stop, onLostPointerCapture: stop,
      onClick: function (e) { if (e.detail === 0 && !off && !p.readOnly) stepBy(dir); }
    });
  }

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', { className: 'gds-num' },
      stepper(-1, 'remove', p.decrementLabel || t('numberInput.decrease'), atMin),
      p.prefix && h('span', { className: 'gds-addon' }, p.prefix),
      h('input', {
        id: id, ref: input, className: 'gds-input gds-num-input', type: 'text', role: 'spinbutton', inputMode: 'decimal', autoComplete: 'off',
        name: p.name, placeholder: p.placeholder, disabled: p.disabled, readOnly: p.readOnly, value: text,
        'aria-valuenow': value == null ? undefined : value, 'aria-valuemin': p.min, 'aria-valuemax': p.max,
        'aria-valuetext': value == null ? undefined : fmt(value),
        'aria-invalid': p.error ? true : undefined,
        'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
        onFocus: function () { editing.current = true; }, onBlur: onBlur, onChange: onText, onKeyDown: onKey
      }),
      p.suffix && h('span', { className: 'gds-addon' }, p.suffix),
      stepper(1, 'add', p.incrementLabel || t('numberInput.increase'), atMax)));
}

function MultiSelect(p) {
  var t = useT();
  var auto = useId(), id = p.id || auto;
  var opts = p.options || [];
  var vs = useControlled(p.value, p.defaultValue || []), value = vs[0], setValue = vs[1];
  var qs = useState(''), query = qs[0], setQuery = qs[1];
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var as = useState(0), active = as[0], setActive = as[1];
  var ms = useState(''), msg = ms[0], setMsg = ms[1];
  var wrap = useRef(null), list = useRef(null), input = useRef(null);
  useDismiss(wrap, open, function () { setOpen(false); });

  function labelOf(v) {
    var o = opts.find(function (x) { return x.value === v; });
    return o ? o.label : v;
  }
  var raw = query.trim(), q = norm(raw);
  var full = p.max != null && value.length >= p.max;
  var items = opts.filter(function (o) {
    return value.indexOf(o.value) < 0 && (!q || norm(o.label).indexOf(q) >= 0);
  });
  if (p.creatable && raw) {
    var exists = opts.some(function (o) { return norm(o.label) === q || norm(o.value) === q; })
      || value.some(function (v) { return norm(labelOf(v)) === q; });
    if (!exists) items = items.concat([{ value: raw, label: raw, create: true }]);
  }
  var act = Math.min(active, items.length - 1);
  var show = open && !full && !p.disabled;

  useEffect(function () {
    var l = list.current; if (!show || !l) return;
    var el = l.children[act]; if (!el) return;
    if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
  }, [act, show]);

  function change(next) { setValue(next); if (p.onChange) p.onChange(next); }
  function add(it) {
    if (!it || it.disabled || full) return;
    change(value.concat([it.value]));
    setMsg(t('multiSelect.added', { name: it.label }));
    setQuery('');
    setActive(0);
  }
  function remove(v) {
    change(value.filter(function (x) { return x !== v; }));
    setMsg(t('multiSelect.removed', { name: labelOf(v) }));
    if (input.current) input.current.focus();
  }
  function onKey(e) {
    var k = e.key;
    if (k === 'ArrowDown') { e.preventDefault(); if (!show) { setOpen(true); setActive(0); } else setActive(Math.min(act + 1, items.length - 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); setActive(Math.max(act - 1, 0)); }
    else if (k === 'Enter') {
      if (show && items[act]) { e.preventDefault(); add(items[act]); }
      else if (raw) e.preventDefault();
    }
    else if (k === ',' && p.creatable && raw) {
      e.preventDefault();
      add(items.filter(function (i) { return i.create; })[0]);
    }
    else if (k === 'Backspace' && !query && value.length && !p.disabled) remove(value[value.length - 1]);
    else if (k === 'Escape') { if (open) { e.preventDefault(); setOpen(false); } else if (query) setQuery(''); }
  }
  function mark(o) {
    var i = q ? norm(o.label).indexOf(q) : -1;
    if (i < 0) return o.label;
    return [o.label.slice(0, i), h('mark', { key: 'm', className: 'gds-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
  }

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', {
      className: 'gds-pop-wrap', ref: wrap,
      onBlur: function (e) { if (!wrap.current.contains(e.relatedTarget)) setOpen(false); }
    },
      h('div', {
        className: cx('gds-ms', p.error && 'is-invalid', p.disabled && 'is-disabled'),
        onClick: function (e) { if (p.disabled) return; if (e.target.tagName !== 'BUTTON' && input.current) { input.current.focus(); setOpen(true); } }
      },
        value.map(function (v) {
          var label = labelOf(v);
          return h('span', { key: v, className: 'gds-tag' },
            h('span', { className: 'gds-tag-label', title: label }, label),
            h('button', { type: 'button', className: 'gds-tag-x', disabled: p.disabled, 'aria-label': t('multiSelect.remove', { name: label }), onClick: function () { remove(v); } }, h(Icon, { name: 'close', size: 12 })));
        }),
        h('input', {
          id: id, ref: input, className: 'gds-ms-input', role: 'combobox', autoComplete: 'off',
          'aria-autocomplete': 'list', 'aria-expanded': show, 'aria-controls': id + '-l',
          'aria-activedescendant': show && items[act] ? id + '-o' + act : undefined,
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          placeholder: value.length ? undefined : p.placeholder, value: query, disabled: p.disabled,
          onChange: function (e) { setQuery(e.target.value); setOpen(true); setActive(0); },
          onKeyDown: onKey
        })),
      show && h('ul', { id: id + '-l', role: 'listbox', 'aria-multiselectable': true, 'aria-label': p.label, ref: list, className: 'gds-pop gds-list' },
        items.length ? items.map(function (o, i) {
          return h('li', {
            key: (o.create ? 'new:' : '') + o.value, id: id + '-o' + i, role: 'option', 'aria-selected': false, 'aria-disabled': o.disabled || undefined,
            className: cx('gds-option', i === act && 'is-active'),
            onPointerMove: function () { if (!o.disabled) setActive(i); },
            onPointerDown: function (e) { e.preventDefault(); },
            onClick: function () { add(o); }
          }, o.create ? h('span', null, t('multiSelect.create', { name: o.label })) : h('span', null, mark(o)), o.create && h(Icon, { name: 'plus' }));
        }) : h('li', { className: 'gds-option gds-empty', role: 'presentation' }, p.emptyText || t('multiSelect.empty'))),
      h('div', { className: 'gds-sr', 'aria-live': 'polite' }, msg)));
}
