// Lógica del carrito: funciones puras, sin tocar la pantalla.
(function (global) {
  const LIMITES = { pastel: 5, pan: 20 };
  const COSTO_ENVIO = 50;
  const LLAVE = 'la-espiga-carrito';

  function limiteDe(tipo) { return LIMITES[tipo] || LIMITES.pan; }

  function avisoLimite(item) {
    const max = limiteDe(item.tipo);
    return item.tipo === 'pastel'
      ? `Puedes pedir hasta ${max} pasteles iguales por pedido. Si necesitas más, llámanos.`
      : `Puedes pedir hasta ${max} piezas de ${item.nombre.toLowerCase()} por pedido.`;
  }

  function agregar(estado, producto, tamano, cant = 1) {
    const clave = producto.id + '-' + (tamano || 'unico');
    const precio = tamano ? producto.tamanos[tamano] : producto.precio;
    const items = estado.items.map(i => ({ ...i }));
    let item = items.find(i => i.clave === clave);
    if (!item) {
      item = { clave, id: producto.id, nombre: producto.nombre, tipo: producto.tipo,
               tamano: tamano || null, precio, img: producto.img, cantidad: 0 };
      items.push(item);
    }
    const deseada = item.cantidad + Math.max(1, Math.floor(cant) || 1);
    const max = limiteDe(item.tipo);
    item.cantidad = Math.min(deseada, max);
    return { estado: { items }, aviso: deseada > max ? avisoLimite(item) : null };
  }

  function cambiarCantidad(estado, clave, n) {
    n = Math.floor(Number(n));
    if (!Number.isFinite(n) || n <= 0) return { estado: quitar(estado, clave), aviso: null };
    let aviso = null;
    const items = estado.items.map(i => {
      if (i.clave !== clave) return i;
      const max = limiteDe(i.tipo);
      if (n > max) aviso = avisoLimite(i);
      return { ...i, cantidad: Math.min(n, max) };
    });
    return { estado: { items }, aviso };
  }

  function quitar(estado, clave) {
    return { items: estado.items.filter(i => i.clave !== clave) };
  }

  function subtotal(estado) {
    return estado.items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  }

  function total(estado, entrega) {
    const sub = subtotal(estado);
    return entrega === 'domicilio' && sub > 0 ? sub + COSTO_ENVIO : sub;
  }

  function piezas(estado) {
    return estado.items.reduce((s, i) => s + i.cantidad, 0);
  }

  // Reconstruye cada renglón a partir del catálogo: lo que venga del
  // navegador solo aporta id, tamaño y cantidad.
  function cargar(storage, productos) {
    let datos;
    try { datos = JSON.parse(storage.getItem(LLAVE)); } catch (e) { /* dañado o bloqueado */ }
    if (!datos || !Array.isArray(datos.items)) return { items: [] };
    if (!productos) return { items: [] };
    let estado = { items: [] };
    for (const g of datos.items) {
      if (!g || typeof g !== 'object') continue;
      const p = productos.find(x => x.id === g.id);
      if (!p) continue;
      const tamano = p.tipo === 'pastel' ? g.tamano : null;
      if (p.tipo === 'pastel' && !(p.tamanos && Object.prototype.hasOwnProperty.call(p.tamanos, tamano))) continue;
      const cant = Math.floor(Number(g.cantidad));
      if (!Number.isFinite(cant) || cant < 1) continue;
      estado = agregar(estado, p, tamano, cant).estado;
    }
    return estado;
  }

  // Horarios para recoger, cada 30 min, hasta media hora antes de cerrar.
  // Lunes a sábado 7:00 a 21:00; domingo 8:00 a 14:00.
  // minimoHoy: minutos desde medianoche de "ahora"; se exige 1 h de anticipación.
  function horasRecoger(fechaISO, minimoHoy) {
    const dia = new Date(fechaISO + 'T12:00:00').getDay();
    const [abre, cierra] = dia === 0 ? [8 * 60, 14 * 60] : [7 * 60, 21 * 60];
    const desde = minimoHoy == null ? abre : Math.max(abre, minimoHoy + 60);
    const horas = [];
    for (let m = abre; m <= cierra - 30; m += 30) {
      if (m < desde) continue;
      horas.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
    }
    return horas;
  }

  function guardar(storage, estado) {
    try { storage.setItem(LLAVE, JSON.stringify(estado)); } catch (e) { /* sin storage */ }
  }

  // Devuelve { campo: mensaje } con los errores; {} si todo está bien.
  // hoy: fecha local en formato AAAA-MM-DD (se compara como texto).
  function validarEntrega(d, hoy) {
    const e = {};
    const vacio = v => !String(v || '').trim();
    if (d.entrega === 'domicilio') {
      if (vacio(d.nombre)) e.nombre = 'Escribe tu nombre.';
      if (!/^\d{10}$/.test(String(d.telefono || '').replace(/[\s\-()]/g, '')))
        e.telefono = 'El teléfono debe tener 10 dígitos.';
      if (vacio(d.calle)) e.calle = 'Escribe la calle y el número.';
      if (vacio(d.colonia)) e.colonia = 'Escribe la colonia.';
    } else {
      if (vacio(d.sucursal)) e.sucursal = 'Elige una sucursal.';
      if (vacio(d.fecha)) e.fecha = 'Elige la fecha.';
      else if (hoy && d.fecha < hoy) e.fecha = 'La fecha no puede ser anterior a hoy.';
      if (vacio(d.hora)) e.hora = 'Elige la hora.';
      if (vacio(d.nombreRecoge)) e.nombreRecoge = 'Escribe el nombre de quien recoge.';
    }
    return e;
  }

  const api = { LIMITES, COSTO_ENVIO, agregar, cambiarCantidad, quitar,
                subtotal, total, piezas, cargar, guardar, validarEntrega, horasRecoger };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.Carrito = api;
})(this);
