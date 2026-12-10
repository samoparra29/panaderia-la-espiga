// Mercado Pago Checkout Pro (modo de prueba): funciones puras que comparten
// la página y la función de servidor (api/crear-preferencia.js).
(function (global) {
  const COSTO_ENVIO = 50;
  const RESULTADOS = ['exito', 'fallo', 'pendiente'];
  const TAMANOS = { chico: 'chico', mediano: 'mediano', grande: 'grande' };

  // Arma el cuerpo de la preferencia. Solo toma del pedido el id, el tamaño
  // y la cantidad: los precios y los límites salen del catálogo y del carrito.
  function armarPreferencia(pedido, { productos, carrito, origen }) {
    if (!pedido || !Array.isArray(pedido.items)) throw new Error('Pedido inválido.');
    if (pedido.entrega !== 'recoger' && pedido.entrega !== 'domicilio') throw new Error('Forma de entrega inválida.');
    if (!/^LE-\d{6}$/.test(String(pedido.folio || ''))) throw new Error('Número de pedido inválido.');

    let estado = { items: [] };
    for (const g of pedido.items) {
      if (!g || typeof g !== 'object') continue;
      const p = productos.find(x => x.id === g.id);
      if (!p) continue;
      const tamano = p.tipo === 'pastel' ? g.tamano : null;
      if (p.tipo === 'pastel' && !(p.tamanos && Object.prototype.hasOwnProperty.call(p.tamanos, tamano))) continue;
      const cant = Math.floor(Number(g.cantidad));
      if (!Number.isFinite(cant) || cant < 1) continue;
      estado = carrito.agregar(estado, p, tamano, cant).estado;
    }
    if (!estado.items.length) throw new Error('El carrito está vacío.');

    const items = estado.items.map(i => ({
      id: i.tamano ? i.clave : i.id,
      title: i.tamano ? `${i.nombre} (${TAMANOS[i.tamano]})` : i.nombre,
      quantity: i.cantidad,
      unit_price: i.precio,
      currency_id: 'MXN',
    }));
    if (pedido.entrega === 'domicilio') {
      items.push({ id: 'envio', title: 'Envío a domicilio', quantity: 1, unit_price: COSTO_ENVIO, currency_id: 'MXN' });
    }

    const base = String(origen).replace(/\/+$/, '');
    return {
      items,
      external_reference: pedido.folio,
      back_urls: {
        success: base + '/?pago=exito',
        failure: base + '/?pago=fallo',
        pending: base + '/?pago=pendiente',
      },
      auto_return: 'approved',
    };
  }

  // Lee los datos con los que Mercado Pago regresa al cliente a la página.
  function leerRegreso(search) {
    const q = new URLSearchParams(search || '');
    const resultado = q.get('pago');
    if (!RESULTADOS.includes(resultado)) return null;
    return {
      resultado,
      status: q.get('status') || q.get('collection_status') || null,
      paymentId: q.get('payment_id') || q.get('collection_id') || null,
      folio: q.get('external_reference') || null,
    };
  }

  const api = { armarPreferencia, leerRegreso };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.MercadoPago = api;
})(this);
