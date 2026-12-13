// @exports ChatThread
function ChatThread(p) {
  var t = useT(), locale = useLocale(p.locale);
  var msgs = p.messages || [];
  var box = useRef(null), seen = useRef(null), near = useRef(true);
  var as = useState(''), said = as[0], setSaid = as[1];
  var last = msgs[msgs.length - 1];
  var lastId = last && last.id;

  React.useLayoutEffect(function () {
    var el = box.current;
    if (el && (near.current || (last && last.own))) el.scrollTop = el.scrollHeight;
  }, [msgs.length]);
  useEffect(function () {
    if (seen.current !== null && lastId !== seen.current && last && !last.own) {
      setSaid(t('extras.chat.newMessage', 'New message from {author}').replace('{author}', last.author || '') + ': ' + last.text);
    }
    seen.current = lastId == null ? '' : lastId;
  }, [lastId]);

  function dayLabel(d) {
    var now = new Date();
    if (sameDay(d, now)) return t('extras.chat.today', 'Today');
    if (sameDay(d, addDays(now, -1))) return t('extras.chat.yesterday', 'Yesterday');
    return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
  }
  var prev = null, rows = [];
  msgs.forEach(function (m) {
    var d = new Date(m.time), newDay = !prev || !sameDay(prev.d, d);
    if (newDay) rows.push(h('div', { key: 'day' + m.id, role: 'separator', className: 'gds-chat-day' }, h('span', null, dayLabel(d))));
    var grouped = !newDay && prev.m.author === m.author && !!prev.m.own === !!m.own && d - prev.d < 5 * 60000;
    rows.push(h(ChatMessage, {
      key: m.id, author: m.author, own: m.own, time: m.time, status: m.status, attachments: m.attachments, grouped: grouped, locale: locale
    }, m.text));
    prev = { m: m, d: d };
  });

  return h('div', { className: cx('gds-chat', p.className) },
    h('div', {
      ref: box, role: 'log', 'aria-live': 'off', 'aria-label': p.label || t('extras.chat.messages', 'Messages'), tabIndex: 0, className: 'gds-chat-list gds-scroll',
      style: p.height ? { height: p.height } : undefined,
      onScroll: function (e) { var el = e.currentTarget; near.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48; }
    }, rows),
    h('div', { className: 'gds-sr', 'aria-live': 'polite', role: 'status' }, said));
}
