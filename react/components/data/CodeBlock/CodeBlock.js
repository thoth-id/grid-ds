// @exports CodeBlock
function codeCopy(text) {
  function legacy() {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacy(); });
  }
  return Promise.resolve(legacy());
}

function CodeBlock(p) {
  var t = useT();
  var cs = useState(false), copied = cs[0], setCopied = cs[1];
  var timer = useRef(0);
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  var code = p.code || '';
  var lines = code.replace(/\n$/, '').split('\n');
  function copy() {
    codeCopy(code).then(function (ok) {
      if (!ok) return;
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(function () { setCopied(false); }, 1500);
    });
  }
  var copyOn = p.copy !== false;
  return h('figure', { className: cx('gds-cb', p.lineNumbers && 'has-lines', p.className) },
    (p.title || copyOn) && h('figcaption', { className: 'gds-cb-head' },
      h('span', { className: 'gds-cb-title' }, p.title),
      copyOn && h(Button, { size: 'sm', variant: 'ghost', icon: copied ? 'check' : 'content_copy', onClick: copy }, copied ? t('extras.code.copied', 'Copied') : t('extras.code.copy', 'Copy')),
      h('span', { className: 'gds-sr', role: 'status' }, copied ? t('extras.code.copied', 'Copied') : '')),
    h('div', { className: 'gds-cb-scroll gds-scroll', tabIndex: 0, role: 'region', 'aria-label': p.title || t('extras.code.label', 'Code') },
      h('pre', { className: 'gds-cb-pre', style: { '--gds-ln': String(lines.length).length } },
        h('code', { className: p.language ? 'language-' + p.language : undefined }, lines.map(function (l, i) {
          return h('span', { key: i, className: 'gds-cb-line' }, l || ' ');
        })))));
}
