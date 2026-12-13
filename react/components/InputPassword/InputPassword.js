// @exports InputPassword
var InputPassword = inputField(function InputPassword(p, ref) {
  var t = useT();
  var ss = useState(false), shown = ss[0], setShown = ss[1];
  return inputText(p, ref, {
    attrs: { type: shown ? 'text' : 'password' },
    trail: function () {
      return h(IconButton, {
        icon: shown ? 'visibility_off' : 'visibility', 'aria-label': t('input.showPassword'),
        'aria-pressed': shown, disabled: p.disabled, onClick: function () { setShown(!shown); }
      });
    }
  });
}, { empty: '' });
Input.Password = InputPassword;
