// @exports InputFile
function inputFileSize(b) {
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB';
  return (b / 1048576).toFixed(1) + ' MB';
}

// The only place that reads `accept`: the native attribute and the check of a dropped file.
function inputFileAccept(accept) {
  var rules = Array.isArray(accept) ? accept.map(function (s) { return String(s).trim().toLowerCase(); }).filter(function (r) { return r && r !== '*' && r !== '*/*'; }) : [];
  return {
    attr: rules.length ? rules.join(',') : undefined,
    allows: function (file) {
      if (!rules.length) return true;
      var name = file.name.toLowerCase(), type = (file.type || '').toLowerCase();
      return rules.some(function (r) {
        if (r.charAt(0) === '.') return name.slice(-r.length) === r;
        if (r.slice(-2) === '/*') return type.indexOf(r.slice(0, -1)) === 0;
        return type === r;
      });
    }
  };
}

function inputFileSame(a, b) { return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified; }

function inputFileList(v) { return v == null ? [] : Array.isArray(v) ? v : [v]; }

var InputFile = inputField(function InputFile(p, ref) {
  var t = useT();
  var id = inputId(p), multi = !!p.multiple;
  var vs = useControlled(p.value, p.defaultValue === undefined ? (multi ? [] : null) : p.defaultValue), setValue = vs[1];
  var files = inputFileList(vs[0]);
  var rs = useState([]), rejected = rs[0], setRejected = rs[1];
  var os = useState(false), over = os[0], setOver = os[1];
  var input = useRef(null);
  var compact = p.variant === 'button';
  var prog = p.progress || {};
  var accept = inputFileAccept(p.accept);
  var frozen = p.locked || p.disabled;

  function mirror(list) {
    var el = input.current;
    if (!el || typeof DataTransfer === 'undefined') return;
    var cur = Array.prototype.slice.call(el.files || []);
    if (cur.length === list.length && cur.every(function (f, i) { return f === list[i]; })) return;
    var dt = new DataTransfer();
    list.forEach(function (f) { dt.items.add(f); });
    el.files = dt.files;
  }
  useEffect(function () { mirror(files); });

  function commit(next) {
    var v = multi ? next : (next[0] || null);
    setValue(v);
    if (p.onValueChange) p.onValueChange(v);
  }
  function add(list) {
    if (frozen) return;
    var base = multi ? files.slice() : [];
    var limit = multi ? p.maxFiles : 1;
    var bad = [], added = 0;
    Array.prototype.slice.call(list).forEach(function (f) {
      if (!accept.allows(f)) bad.push(t('fileInput.rejectType', { name: f.name }));
      else if (p.maxSize != null && f.size > p.maxSize) bad.push(t('fileInput.rejectSize', { name: f.name, size: inputFileSize(p.maxSize) }));
      else if (base.some(function (x) { return inputFileSame(x, f); })) return;
      else if (limit != null && base.length >= limit) bad.push(limit === 1 ? t('fileInput.rejectOne', { name: f.name }) : t('fileInput.rejectLimit', { name: f.name, n: limit }));
      else { base.push(f); added++; }
    });
    setRejected(bad);
    if (added) commit(base);
  }
  function removeAt(i) {
    if (p.locked) return;
    setRejected([]);
    commit(files.filter(function (f, k) { return k !== i; }));
  }
  function browse() { if (!frozen && input.current) input.current.click(); }
  function hasFiles(e) { return Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0; }

  var native = h('input', {
    type: 'file', ref: input, className: 'gds-file-native', tabIndex: -1, 'aria-hidden': true,
    name: p.name, accept: accept.attr, multiple: multi, required: p.required || undefined, disabled: p.disabled || undefined,
    onChange: function (e) {
      var l = Array.prototype.slice.call(e.target.files);
      e.target.value = '';
      add(l);
      mirror(files);
    }
  });
  var trigger = Object.assign(pickerAttrs(p, id), { ref: ref, 'aria-readonly': undefined, 'aria-disabled': p.locked || undefined, onClick: inputChain(p, 'onClick', browse) });

  var top;
  if (compact) {
    var label = !files.length ? t('fileInput.none') : files.length === 1 ? files[0].name : t('fileInput.count', { n: files.length });
    top = h('div', { className: 'gds-file-btn' },
      native,
      h('button', Object.assign(trigger, { type: 'button', className: 'gds-btn gds-btn--secondary gds-btn--md' }), h(Icon, { name: 'upload' }), t(multi ? 'fileInput.chooseMany' : 'fileInput.chooseOne')),
      h('span', { className: cx('gds-file-btn-name', !files.length && 'is-empty'), title: label }, label),
      files.length > 0 && !p.locked && h(IconButton, {
        icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled,
        'aria-label': files.length === 1 ? t('fileInput.remove', { name: files[0].name }) : t('fileInput.removeAll'),
        onClick: function () { setRejected([]); commit([]); }
      }));
  } else {
    top = h('div', {
      className: cx('gds-drop', over && 'is-over', p.disabled && 'is-disabled'),
      onDragEnter: function (e) { if (!hasFiles(e)) return; e.preventDefault(); if (!frozen) setOver(true); },
      onDragOver: function (e) {
        if (!hasFiles(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = frozen ? 'none' : 'copy';
        if (!frozen) setOver(true);
      },
      onDragLeave: function (e) { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); },
      onDrop: function (e) { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }
    },
      native,
      h(Icon, { name: 'upload', className: 'gds-drop-icon' }),
      h('div', { className: 'gds-drop-text' }, t('fileInput.drop') + ' ',
        h('button', Object.assign(trigger, { type: 'button', className: 'gds-drop-browse' }), t('fileInput.browse'))));
  }

  return inputWrap(p, id, h(React.Fragment, null,
    top,
    rejected.length > 0 && h('div', { className: 'gds-file-rejected gds-error', role: 'alert' },
      rejected.map(function (m, i) { return h('p', { key: i }, m); })),
    !compact && files.length > 0 && h('ul', { className: 'gds-files', 'aria-label': t('fileInput.list') }, files.map(function (f, i) {
      var s = prog[f.name], busy = s && (s.status === 'uploading' || (!s.status && s.value != null));
      return h('li', { key: f.name + i, className: 'gds-file' },
        h(Icon, { name: 'description', className: 'gds-file-icon' }),
        h('span', { className: 'gds-file-name', title: f.name }, f.name),
        h('span', { className: 'gds-file-size gds-mono' }, inputFileSize(f.size)),
        s && h('span', { className: cx('gds-file-status', s.status === 'done' && 'is-done', s.status === 'error' && 'is-error') },
          busy && s.value != null && h('span', { className: 'gds-mono gds-tnum' }, Math.round(s.value) + '%'),
          s.status === 'done' && [h(Icon, { key: 'i', name: 'check' }), s.message || t('fileInput.uploaded')],
          s.status === 'error' && (s.message || t('fileInput.failed'))),
        !p.locked && h(IconButton, { icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled, 'aria-label': t('fileInput.remove', { name: f.name }), onClick: function () { removeAt(i); } }),
        busy && h(Progress, { className: 'gds-file-bar', value: s.value, label: t('fileInput.uploading', { name: f.name }) }));
    }))));
}, { empty: function (p) { return p.multiple ? [] : null; }, pick: true });
Input.File = InputFile;
