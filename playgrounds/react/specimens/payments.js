(function () {
  var G = window.Grid, h = React.createElement;
  var t0 = Date.now();
  var PIX = G.pixPayload({key: 'pagamentos@acme.com.br', name: 'Acme Comércio Ltda', city: 'São Paulo', amount: 349.9, txid: 'PED20481'});
  var LONG = G.pixPayload({key: '3f0c1e52-7a4b-4d1e-9c1a-5b7e2a9d8c11', name: 'Acme Comércio Ltda', city: 'São Paulo', amount: 1280, txid: 'PED20481', description: 'Order 20481, 3 items'});

  gallery.add('PixPayment', [
    tab('States', function () {
      return stack.apply(null, ['waiting', 'paid', 'expired'].map(function (status) {
        return block(status, h('div', {style: {width: '100%', maxWidth: 760}}, h(G.PixPayment, {pixKey: 'pagamentos@acme.com.br', name: 'Acme Comércio Ltda', city: 'São Paulo', amount: 349.9, txid: 'PED20481',
          size: 140, expiresAt: t0 + (14 * 60 + 32) * 1000, now: t0, status: status})));
      }));
    })
  ]);

  gallery.add('QrCode', [
    tab('Sizes', function () {
      return matrix([96, 140, 200], ['short link', 'pix code'], function (kind, size) {
        return h(G.QrCode, {value: kind === 'pix code' ? PIX : 'https://acme.com/orders/20481', size: size, label: kind});
      });
    }),
    tab('Content', function () {
      return matrix(['short link', 'pix code', 'pix code, long'], ['qr'], function (row, kind) {
        return h(G.QrCode, {value: kind === 'short link' ? 'https://acme.com/orders/20481' : kind === 'pix code' ? PIX : LONG, size: 140, label: kind});
      });
    })
  ]);
})();
