// @exports InputUrl
var InputUrl = inputField(function InputUrl(p, ref) {
  var t = useT();
  return inputText(p, ref, {
    attrs: { type: 'url', inputMode: 'url' },
    check: function (v) { return /^[a-z][a-z0-9+.-]*:\/\/[^\s\/?#]+\S*$/i.test(v.trim()); },
    message: t('input.invalidUrl')
  });
}, { empty: '' });
Input.Url = InputUrl;
