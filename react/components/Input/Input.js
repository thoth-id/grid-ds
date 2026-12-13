// @exports Input
var Input = inputField(function Input(p, ref) {
  return inputText(p, ref, { attrs: { type: 'text' } });
}, { empty: '' });
