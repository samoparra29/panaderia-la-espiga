// Función de servidor para Vercel: crea la preferencia de pago de Mercado Pago.
// La clave privada vive solo en la variable de entorno MP_ACCESS_TOKEN.
const { PRODUCTOS } = require('../js/productos.js');
const Carrito = require('../js/carrito.js');
const { armarPreferencia } = require('../js/mercadopago.js');

const URL_PREFERENCIAS = 'https://api.mercadopago.com/checkout/preferences';

module.exports = async function crearPreferencia(req, res) {
  // GET: la página pregunta si Mercado Pago está listo (nunca se devuelve la clave).
  if (req.method === 'GET') {
    return res.status(200).json({ mercadoPago: Boolean(process.env.MP_ACCESS_TOKEN) });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Usa POST.' });
  }

  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) {
    return res.status(500).json({ error: 'Falta configurar MP_ACCESS_TOKEN en Vercel.' });
  }

  let preferencia;
  try {
    const pedido = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const origen = 'https://' + req.headers.host;
    preferencia = armarPreferencia(pedido, { productos: PRODUCTOS, carrito: Carrito, origen });
  } catch (e) {
    return res.status(400).json({ error: e.message || 'Pedido inválido.' });
  }

  try {
    const r = await fetch(URL_PREFERENCIAS, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(preferencia),
    });
    const datos = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error('Mercado Pago respondió', r.status, datos);
      return res.status(502).json({ error: 'Mercado Pago no pudo crear el pago.' });
    }
    return res.status(200).json({ id: datos.id, url: datos.init_point || datos.sandbox_init_point });
  } catch (e) {
    console.error('No se pudo contactar a Mercado Pago', e);
    return res.status(502).json({ error: 'No se pudo contactar a Mercado Pago.' });
  }
};
