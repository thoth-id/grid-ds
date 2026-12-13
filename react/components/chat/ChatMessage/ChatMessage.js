// @exports ChatMessage
var CHAT_STATE = { sent: 'check', delivered: 'done_all', read: 'done_all' };

function chatTime(d, locale) { return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }); }

function ChatMessage(p) {
  var t = useT(), locale = useLocale(p.locale);
  var d = p.time == null ? null : new Date(p.time);
  var stateLabel = { sent: t('extras.chat.sent', 'Sent'), delivered: t('extras.chat.delivered', 'Delivered'), read: t('extras.chat.read', 'Read') };
  return h('div', { className: cx('gds-chat-msg', p.own && 'is-own', p.grouped && 'is-grouped', p.className) },
    !p.grouped && h('div', { className: 'gds-chat-meta' },
      !p.own && p.author && h('strong', { className: 'gds-chat-author' }, p.author),
      d && h('time', { className: 'gds-chat-time', dateTime: d.toISOString() }, chatTime(d, locale))),
    h('div', { className: 'gds-chat-bubble' },
      p.children && h('div', { className: 'gds-chat-text' }, p.children),
      p.attachments && p.attachments.length > 0 && h('ul', { className: 'gds-chat-files' }, p.attachments.map(function (a, i) {
        var inner = [h(Icon, { key: 'i', name: 'description' }), h('span', { key: 'n', className: 'gds-chat-file-name' }, a.name), a.size && h('span', { key: 's', className: 'gds-chat-file-size' }, a.size)];
        return h('li', { key: i }, a.href ? h('a', { className: 'gds-chat-file', href: a.href, download: a.name }, inner) : h('span', { className: 'gds-chat-file' }, inner));
      })),
      p.own && p.status && h('span', { className: cx('gds-chat-state', 'is-' + p.status), role: 'img', 'aria-label': stateLabel[p.status] }, h(Icon, { name: CHAT_STATE[p.status], size: 14 }))));
}
