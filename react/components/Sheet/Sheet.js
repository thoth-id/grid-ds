// @exports Sheet
function Sheet(p) {
  return h(Dialog, Object.assign({}, p, { side: p.side || 'right' }));
}
