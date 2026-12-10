const test = require('node:test');
const assert = require('node:assert');
const MP = require('../js/mercadopago.js');
const C = require('../js/carrito.js');
const { PRODUCTOS } = require('../js/productos.js');

const ops = { productos: PRODUCTOS, carrito: C, origen: 'https://la-espiga.vercel.app' };
const pedido = (extra = {}) => ({
  items: [{ id: 'concha', tamano: null, cantidad: 2 }, { id: 'chocolate', tamano: 'grande', cantidad: 1 }],
  entrega: 'recoger', folio: 'LE-123456', ...extra,
});

test('usa los precios del catálogo aunque el pedido traiga otros', () => {
  const p = MP.armarPreferencia(pedido({ items: [{ id: 'concha', tamano: null, cantidad: 2, precio: 1, unit_price: 1 }] }), ops);
  assert.strictEqual(p.items[0].unit_price, 14);
  assert.strictEqual(p.items[0].quantity, 2);
  assert.strictEqual(p.items[0].currency_id, 'MXN');
  assert.strictEqual(p.items[0].title, 'Concha');
});

test('el título del pastel lleva su tamaño y el precio de ese tamaño', () => {
  const p = MP.armarPreferencia(pedido(), ops);
  const pastel = p.items.find(i => i.id === 'chocolate-grande');
  assert.strictEqual(pastel.title, 'Pastel de chocolate (grande)');
  assert.strictEqual(pastel.unit_price, 620);
});

test('aplica los límites de cantidad', () => {
  const p = MP.armarPreferencia(pedido({ items: [{ id: 'concha', tamano: null, cantidad: 30 }] }), ops);
  assert.strictEqual(p.items[0].quantity, 20);
});

test('a domicilio agrega el envío de $50; al recoger no', () => {
  const dom = MP.armarPreferencia(pedido({ entrega: 'domicilio' }), ops);
  const envio = dom.items.find(i => i.id === 'envio');
  assert.deepStrictEqual(envio, { id: 'envio', title: 'Envío a domicilio', quantity: 1, unit_price: 50, currency_id: 'MXN' });
  const rec = MP.armarPreferencia(pedido(), ops);
  assert.ok(!rec.items.some(i => i.id === 'envio'));
});

test('regreso, referencia y auto_return', () => {
  const p = MP.armarPreferencia(pedido(), ops);
  assert.deepStrictEqual(p.back_urls, {
    success: 'https://la-espiga.vercel.app/?pago=exito',
    failure: 'https://la-espiga.vercel.app/?pago=fallo',
    pending: 'https://la-espiga.vercel.app/?pago=pendiente',
  });
  assert.strictEqual(p.auto_return, 'approved');
  assert.strictEqual(p.external_reference, 'LE-123456');
});

test('rechaza pedidos inválidos', () => {
  assert.throws(() => MP.armarPreferencia(pedido({ items: [] }), ops));
  assert.throws(() => MP.armarPreferencia(pedido({ items: [{ id: 'no-existe', cantidad: 1 }] }), ops));
  assert.throws(() => MP.armarPreferencia(pedido({ items: 'x' }), ops));
  assert.throws(() => MP.armarPreferencia(pedido({ entrega: 'dron' }), ops));
  assert.throws(() => MP.armarPreferencia(pedido({ folio: 'X' }), ops));
  assert.throws(() => MP.armarPreferencia(null, ops));
});

test('leerRegreso', () => {
  assert.deepStrictEqual(
    MP.leerRegreso('?pago=exito&status=approved&payment_id=123&external_reference=LE-123456'),
    { resultado: 'exito', status: 'approved', paymentId: '123', folio: 'LE-123456' });
  assert.strictEqual(MP.leerRegreso(''), null);
  assert.strictEqual(MP.leerRegreso('?pago=otro'), null);
  assert.strictEqual(MP.leerRegreso('?pago=fallo').resultado, 'fallo');
});
