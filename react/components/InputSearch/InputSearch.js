// @exports InputSearch
var InputSearch = inputField(function InputSearch(p, ref) {
  var t = useT();
  return inputText(p, ref, {
    attrs: { type: 'search', inputMode: 'search', enterKeyHint: 'search' },
    cls: 'gds-search',
    lead: function () { return inputAddon(h(Icon, { name: 'search' })); },
    trail: function (c) {
      return c.value && !p.locked && !p.disabled
        ? h(IconButton, { icon: 'close', 'aria-label': t('input.clearSearch'), onClick: function () { c.set(''); c.focus(); } })
        : null;
    },
    keydown: function (e, c) {
      if (e.key === 'Escape' && c.value) { e.preventDefault(); e.stopPropagation(); c.set(''); }
    }
  });
}, { empty: '' });
Input.Search = InputSearch;
