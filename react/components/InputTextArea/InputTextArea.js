// @exports InputTextArea
var InputTextArea = React.forwardRef(function InputTextArea(p, ref) {
  return inputText(p, ref, { tag: 'textarea', attrs: { rows: 4 }, cls: 'gds-textarea' });
});
Input.TextArea = InputTextArea;
