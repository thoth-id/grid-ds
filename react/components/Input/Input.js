// @exports Input
var Input = React.forwardRef(function Input(p, ref) {
  return inputText(p, ref, { attrs: { type: 'text' } });
});
