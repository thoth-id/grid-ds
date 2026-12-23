// Helpers for the gallery specimens in specimens/<group>.js.
// gallery.add('Button', [tab('Variants', function () { return ... })]) adds tabs after the Overview tab of a component.
// A tab's render function is a React component, so it may use hooks.

(function () {
  var h = React.createElement;
  var specimens = {};

  function tab(label, render) {
    return {label: label, render: render};
  }

  function add(name, tabs) {
    if (specimens[name]) throw new Error('gallery: ' + name + ' has specimens already');
    specimens[name] = tabs;
  }

  // A labelled table: one column per item of cols, one row per item of rows, cell(row, col) draws each cell.
  function matrix(cols, rows, cell) {
    return h('table', {className: 'gx-matrix'},
      h('thead', null, h('tr', null, h('th'), cols.map(function (col) {
        return h('th', {key: String(col), scope: 'col'}, String(col));
      }))),
      h('tbody', null, rows.map(function (row) {
        return h('tr', {key: String(row)},
          h('th', {scope: 'row'}, String(row)),
          cols.map(function (col) { return h('td', {key: String(col)}, cell(row, col)); }));
      })));
  }

  // A labelled block: a small caption over its children.
  function block(caption) {
    var children = Array.prototype.slice.call(arguments, 1);
    return h('div', {className: 'gx-block'}, h('div', {className: 'gx-caption'}, caption), h.apply(null, ['div', {className: 'gx-row'}].concat(children)));
  }

  function row() {
    return h.apply(null, ['div', {className: 'gx-row'}].concat(Array.prototype.slice.call(arguments)));
  }

  function stack() {
    return h.apply(null, ['div', {className: 'gx-stack'}].concat(Array.prototype.slice.call(arguments)));
  }

  // A row whose items keep their own height instead of stretching.
  function topRow() {
    return h.apply(null, ['div', {className: 'gx-row', style: {alignItems: 'flex-start'}}].concat(Array.prototype.slice.call(arguments)));
  }

  // A fixed-width box for components that fill their parent.
  function wide(width, child) {
    return h('div', {style: {width: width}}, child);
  }

  function noop() {}

  // A fixed-size frame for components that fill their parent (shells, panes, mobile screens).
  function frame(width, height, child) {
    return h('div', {className: 'gx-frame', style: {width: width, height: height}}, child);
  }

  window.gallery = {add: add, specimens: specimens};
  window.tab = tab;
  window.matrix = matrix;
  window.block = block;
  window.row = row;
  window.stack = stack;
  window.topRow = topRow;
  window.wide = wide;
  window.noop = noop;
  window.frame = frame;
})();
