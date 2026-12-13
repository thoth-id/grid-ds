// @exports InputTextArea
var InputTextArea = inputField(function InputTextArea(p, ref) {
  return inputText(p, ref, { tag: 'textarea', attrs: { rows: 4 }, cls: 'gds-textarea' });
}, { empty: '' });
Input.TextArea = InputTextArea;
