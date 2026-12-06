# TemplateCheckout

Group: Templates

Import: none. A page template is not exported; copy its structure and build it from the components it lists.

Start here for a Brazilian checkout page: customer data, payment method and an order summary side by side, stacked on narrow screens.

Uses `Card`, `Input`, `CpfInput`, `PhoneInput` and `CepInput` (from the br part, plain `Input` when it is not loaded), `ChoiceCards`, `Alert`, `Button` and `PixPayment`. Pix, card and boleto are `ChoiceCards`; Pix shows the QR code and the "copia e cola" code with a 5% discount reflected in the total, and an expired code is renewed with "Generate new code". The preview runs inside `GridProvider` with `Grid.strings.ptBR`.

Do: keep one primary action per method and show the total that will be charged.
Don't: ask for card fields before the payer chose card.
