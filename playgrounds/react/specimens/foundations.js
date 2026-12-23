(function () {
  var h = React.createElement;

  gallery.add('Icon', [
    tab('Sizes', function () {
      return matrix([16, 20, 24, 32], ['add', 'search', 'edit', 'delete', 'home', 'mail'], function (name, size) {
        return h(window.Grid.Icon, {name: name, size: size});
      });
    })
  ]);
})();
