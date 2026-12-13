// @exports DownloadButton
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
