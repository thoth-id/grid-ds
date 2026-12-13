// @exports AlertDialog
function AlertDialog(p) {
  var t = useT();
  var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpen = vs[1];
  var bs = useState(false), busy = bs[0], setBusy = bs[1];
  var es = useState(null), err = es[0], setErr = es[1];
  var busyRef = useRef(false), auto = useId();

  function change(v) {
    if (busyRef.current && !v) return;
    setOpen(v);
    if (!v) setErr(null);
    if (p.onOpenChange) p.onOpenChange(v);
  }
  function fail(e) {
    busyRef.current = false; setBusy(false);
    setErr((e && e.message) || t('extras.alertDialog.error', 'Something went wrong. Try again.'));
  }
  function run() {
    var r;
    setErr(null);
    try { r = p.onAction ? p.onAction() : undefined; } catch (e) { fail(e); return; }
    if (r && typeof r.then === 'function') {
      busyRef.current = true; setBusy(true);
      r.then(function () { busyRef.current = false; setBusy(false); change(false); }, fail);
    } else change(false);
  }
  useEffect(function () {
    var c = err && document.getElementById(auto + 'c');
    if (c) c.focus();
  }, [err]);

  return h(Dialog, {
    alert: true, open: open, onOpenChange: change, trigger: p.trigger, title: p.title, description: p.description, width: p.width,
    footer: h(React.Fragment, null,
      h(Button, { id: auto + 'c', 'data-autofocus': true, disabled: busy, onClick: function () { change(false); } }, p.cancelLabel || t('extras.alertDialog.cancel', 'Cancel')),
      h(Button, { variant: p.destructive ? 'danger' : 'primary', loading: busy, onClick: run }, p.actionLabel || t('extras.alertDialog.confirm', 'Confirm')))
  }, p.children, err && h(Alert, { tone: 'danger', className: 'gds-ad-error' }, err));
}
