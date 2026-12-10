const test = require('node:test');
const assert = require('node:assert');
const handler = require('../api/crear-preferencia.js');

function resFalso() {
  return {
    statusCode: 200, cuerpo: null, headers: {},
    status(c) { this.statusCode = c; return this; },
    setHeader(k, v) { this.headers[k] = v; },
    json(b) { this.cuerpo = b; return this; },
  };
}
const pedido = { items: [{ id: 'concha', tamano: null, cantidad: 2, unit_price: 1 }], entrega: 'domicilio', folio: 'LE-000123' };
const req = (extra = {}) => ({ method: 'POST', headers: { host: 'la-espiga.vercel.app' }, body: pedido, ...extra });

let fetchOriginal;
test.beforeEach(() => { fetchOriginal = global.fetch; process.env.MP_ACCESS_TOKEN = 'TEST'; });
test.afterEach(() => { global.fetch = fetchOriginal; delete process.env.MP_ACCESS_TOKEN; });

test('GET dice si Mercado Pago está configurado, sin mostrar la clave', async () => {
  let res = resFalso();
  await handler(req({ method: 'GET' }), res);
  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(res.cuerpo, { mercadoPago: true });
  delete process.env.MP_ACCESS_TOKEN;
  res = resFalso();
  await handler(req({ method: 'GET' }), res);
  assert.deepStrictEqual(res.cuerpo, { mercadoPago: false });
});

test('otros métodos responden 405', async () => {
  const res = resFalso();
  await handler(req({ method: 'PUT' }), res);
  assert.strictEqual(res.statusCode, 405);
});

test('sin token responde 500', async () => {
  delete process.env.MP_ACCESS_TOKEN;
  const res = resFalso();
  await handler(req(), res);
  assert.strictEqual(res.statusCode, 500);
  assert.ok(res.cuerpo.error);
});

test('pedido inválido responde 400 sin llamar a Mercado Pago', async () => {
  let llamado = false;
  global.fetch = async () => { llamado = true; };
  const res = resFalso();
  await handler(req({ body: {} }), res);
  assert.strictEqual(res.statusCode, 400);
  assert.ok(!llamado);
});

test('crea la preferencia con precios del catálogo y devuelve la url', async () => {
  let llamada;
  global.fetch = async (url, opciones) => {
    llamada = { url, opciones, cuerpo: JSON.parse(opciones.body) };
    return { ok: true, status: 201, json: async () => ({ id: 'pref-1', init_point: 'https://www.mercadopago.com.mx/checkout/v1/redirect?pref_id=pref-1' }) };
  };
  const res = resFalso();
  await handler(req(), res);
  assert.strictEqual(llamada.url, 'https://api.mercadopago.com/checkout/preferences');
  assert.strictEqual(llamada.opciones.method, 'POST');
  assert.strictEqual(llamada.opciones.headers.Authorization, 'Bearer TEST');
  assert.strictEqual(llamada.cuerpo.items[0].unit_price, 14);
  assert.strictEqual(llamada.cuerpo.items.at(-1).id, 'envio');
  assert.strictEqual(llamada.cuerpo.back_urls.success, 'https://la-espiga.vercel.app/?pago=exito');
  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(res.cuerpo, { id: 'pref-1', url: 'https://www.mercadopago.com.mx/checkout/v1/redirect?pref_id=pref-1' });
});

test('acepta el cuerpo como texto JSON', async () => {
  global.fetch = async () => ({ ok: true, status: 201, json: async () => ({ id: 'p', sandbox_init_point: 'https://sandbox.example/p' }) });
  const res = resFalso();
  await handler(req({ body: JSON.stringify(pedido) }), res);
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.cuerpo.url, 'https://sandbox.example/p');
});

test('un error de Mercado Pago responde 502', async () => {
  global.fetch = async () => ({ ok: false, status: 401, json: async () => ({ message: 'invalid token' }) });
  const res = resFalso();
  await handler(req(), res);
  assert.strictEqual(res.statusCode, 502);
  assert.ok(res.cuerpo.error);
});

test('si Mercado Pago no responde, 502', async () => {
  global.fetch = async () => { throw new Error('sin red'); };
  const res = resFalso();
  await handler(req(), res);
  assert.strictEqual(res.statusCode, 502);
});
