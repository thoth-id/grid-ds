// @exports FileInput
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
