// @exports useFormContext
var FormCtx = React.createContext(null);

function useFormContext() {
  var c = React.useContext(FormCtx);
  if (!c) throw new Error('useFormContext must be used inside Form');
  return c;
}
