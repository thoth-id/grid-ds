// @exports GridProvider
function GridProvider(p) {
  var value = React.useMemo(function () { return { strings: p.strings || null, locale: p.locale }; }, [p.strings, p.locale]);
  return h(StringsCtx.Provider, { value: value }, p.children);
}
