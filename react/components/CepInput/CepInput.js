// @exports CepInput, formatCep
var BR_CEP_MASK = '00000-000';

function formatCep(value) { return brFormat(BR_CEP_MASK, String(value == null ? '' : value)); }

function CepInput(p) {
  var vs = useControlled(p.value, p.defaultValue || ''), setValue = vs[1];
  var raw = brClean(BR_CEP_MASK, String(vs[0] == null ? '' : vs[0]));
  return h(MaskedInput, Object.assign({ placeholder: '00000-000', autoComplete: 'postal-code' }, omit(p, ['onComplete', 'value', 'defaultValue', 'onValueChange']), {
    mask: BR_CEP_MASK,
    value: raw,
    onValueChange: function (r, f) {
      setValue(r);
      if (p.onValueChange) p.onValueChange(r, f);
      if (r.length === 8 && p.onComplete) p.onComplete(r, f);
    }
  }));
}
