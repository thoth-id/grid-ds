// @exports InputTel
var InputTel = React.forwardRef(function InputTel(p, ref) {
  return h(InputMask, Object.assign({ autoComplete: 'tel-national' }, omit(p, ['showCountryCode', 'nativeProps']), {
    ref: ref,
    mask: p.mask || 'phone',
    prefix: p.showCountryCode ? '+55' : p.prefix,
    nativeProps: Object.assign({ type: 'tel', inputMode: 'tel' }, p.nativeProps)
  }));
});
Input.Tel = InputTel;
