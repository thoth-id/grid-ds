// @exports InputEmail
function inputEmailValid(v, multiple) {
  return (multiple ? v.split(',') : [v]).every(function (x) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim()); });
}

var InputEmail = inputField(function InputEmail(p, ref) {
  var t = useT();
  return inputText(p, ref, {
    attrs: { type: 'email', inputMode: 'email', autoComplete: 'email', multiple: p.multiple || undefined },
    check: function (v) { return inputEmailValid(v, p.multiple); },
    message: t('input.invalidEmail')
  });
}, { empty: '' });
Input.Email = InputEmail;
