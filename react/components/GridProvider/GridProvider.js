// @exports GridProvider
function GridProvider(p) {
  var value = React.useMemo(function () { return { strings: p.strings || null, locale: p.locale }; }, [p.strings, p.locale]);
  var parent = React.useContext(MasksCtx);
  var masks = React.useMemo(function () { return p.masks ? Object.assign({}, parent, p.masks) : parent; }, [p.masks, parent]);
  return h(MasksCtx.Provider, { value: masks }, h(StringsCtx.Provider, { value: value }, p.children));
}
