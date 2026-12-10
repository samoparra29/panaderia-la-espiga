const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/carrito.js');
const { PRODUCTOS } = require('../js/productos.js');

const vacio = () => ({ items: [] });
const pastel = PRODUCTOS.find(p => p.id === 'tres-leches');
const concha = PRODUCTOS.find(p => p.id === 'concha');

test('catálogo: 6 pasteles y 7 panes, sin empanada', () => {
  assert.strictEqual(PRODUCTOS.filter(p => p.tipo === 'pastel').length, 6);
  assert.strictEqual(PRODUCTOS.filter(p => p.tipo === 'pan').length, 7);
  assert.ok(!PRODUCTOS.some(p => p.id === 'empanada'));
});

test('un carrito guardado con empanada la descarta al cargar', () => {
  const g = JSON.stringify({ items: [{ id: 'empanada', tamano: null, cantidad: 2 }, { id: 'concha', tamano: null, cantidad: 1 }] });
  const e = C.cargar({ getItem: () => g }, PRODUCTOS);
  assert.deepStrictEqual(e.items.map(i => i.id), ['concha']);
});

test('agregar dos veces suma cantidad', () => {
  let { estado } = C.agregar(vacio(), concha, null, 2);
  ({ estado } = C.agregar(estado, concha, null, 3));
  assert.strictEqual(estado.items.length, 1);
  assert.strictEqual(estado.items[0].cantidad, 5);
  assert.strictEqual(estado.items[0].clave, 'concha-unico');
});

test('mismo pastel en tamaños distintos son dos renglones con precio propio', () => {
  let { estado } = C.agregar(vacio(), pastel, 'chico', 1);
  ({ estado } = C.agregar(estado, pastel, 'grande', 1));
  assert.strictEqual(estado.items.length, 2);
  assert.strictEqual(C.subtotal(estado), pastel.tamanos.chico + pastel.tamanos.grande);
});

test('pastel se limita a 5 con aviso', () => {
  const r = C.agregar(vacio(), pastel, 'mediano', 6);
  assert.strictEqual(r.estado.items[0].cantidad, 5);
  assert.ok(r.aviso);
});

test('pan se limita a 20 con aviso', () => {
  const r = C.agregar(vacio(), concha, null, 25);
  assert.strictEqual(r.estado.items[0].cantidad, 20);
  assert.ok(r.aviso);
});

test('cambiar cantidad respeta límite y 0 quita', () => {
  let { estado } = C.agregar(vacio(), concha, null, 1);
  let r = C.cambiarCantidad(estado, 'concha-unico', 30);
  assert.strictEqual(r.estado.items[0].cantidad, 20);
  assert.ok(r.aviso);
  r = C.cambiarCantidad(r.estado, 'concha-unico', 0);
  assert.strictEqual(r.estado.items.length, 0);
});

test('quitar, piezas y total con domicilio', () => {
  let { estado } = C.agregar(vacio(), concha, null, 4);
  ({ estado } = C.agregar(estado, pastel, 'chico', 1));
  assert.strictEqual(C.piezas(estado), 5);
  assert.strictEqual(C.total(estado, 'recoger'), C.subtotal(estado));
  assert.strictEqual(C.total(estado, 'domicilio'), C.subtotal(estado) + 50);
  estado = C.quitar(estado, 'concha-unico');
  assert.strictEqual(estado.items.length, 1);
});

test('cargar tolera datos dañados o storage bloqueado', () => {
  assert.deepStrictEqual(C.cargar({ getItem: () => '{malo' }), { items: [] });
  assert.deepStrictEqual(C.cargar({ getItem: () => { throw new Error('x'); } }), { items: [] });
  assert.deepStrictEqual(C.cargar({ getItem: () => null }), { items: [] });
  assert.doesNotThrow(() => C.guardar({ setItem: () => { throw new Error('x'); } }, vacio()));
});

test('guardar y cargar ida y vuelta', () => {
  const mem = {}; const s = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
  const { estado } = C.agregar(vacio(), concha, null, 3);
  C.guardar(s, estado);
  assert.deepStrictEqual(C.cargar(s, PRODUCTOS), estado);
});

test('validarEntrega: recoger con fecha pasada o vacíos marca errores', () => {
  const e = C.validarEntrega({ entrega: 'recoger', sucursal: 'centro', fecha: '2026-11-10', hora: '10:00', nombreRecoge: '' }, '2026-11-16');
  assert.ok(e.fecha); assert.ok(e.nombreRecoge); assert.ok(!e.sucursal);
  const ok = C.validarEntrega({ entrega: 'recoger', sucursal: 'centro', fecha: '2026-11-16', hora: '10:00', nombreRecoge: 'Ana' }, '2026-11-16');
  assert.deepStrictEqual(ok, {});
});

test('validarEntrega: domicilio exige teléfono de 10 dígitos y dirección', () => {
  const e = C.validarEntrega({ entrega: 'domicilio', nombre: 'Ana', telefono: '66912', calle: '', colonia: 'Centro' });
  assert.ok(e.telefono); assert.ok(e.calle); assert.ok(!e.nombre);
  const ok = C.validarEntrega({ entrega: 'domicilio', nombre: 'Ana', telefono: '669 123 4567', calle: 'Juárez 10', colonia: 'Centro' });
  assert.deepStrictEqual(ok, {});
});

test('cargar descarta renglones inválidos, limita cantidades y toma precios del catálogo', () => {
  const guardado = { items: [
    null,
    { id: 'chocolate', tipo: 'pastel', tamano: 'xx', cantidad: 1 },
    { id: 'no-existe', cantidad: 1 },
    { id: 'concha', tamano: null, cantidad: 99, precio: 1 },
    { id: 'tres-leches', tamano: 'chico', cantidad: 2, precio: 1, img: '"><script>' },
    { id: 'oreja', tamano: null, cantidad: 0 },
  ] };
  const e = C.cargar({ getItem: () => JSON.stringify(guardado) }, PRODUCTOS);
  assert.strictEqual(e.items.length, 2);
  const con = e.items.find(i => i.id === 'concha');
  assert.strictEqual(con.cantidad, 20);
  assert.strictEqual(con.precio, 14);
  const tl = e.items.find(i => i.id === 'tres-leches');
  assert.strictEqual(tl.precio, 280);
  assert.strictEqual(tl.img, PRODUCTOS.find(p => p.id === 'tres-leches').img);
  assert.ok(tl.img.startsWith('https://commons.wikimedia.org/wiki/Special:FilePath/'));
  assert.strictEqual(tl.clave, 'tres-leches-chico');
});

test('horasRecoger sigue el horario de la sucursal y la anticipación de hoy', () => {
  const domingo = C.horasRecoger('2026-11-22');
  assert.strictEqual(domingo[0], '08:00');
  assert.strictEqual(domingo[domingo.length - 1], '13:30');
  const lunes = C.horasRecoger('2026-11-23');
  assert.strictEqual(lunes[0], '07:00');
  assert.strictEqual(lunes[lunes.length - 1], '20:30');
  const hoyTarde = C.horasRecoger('2026-11-23', 19 * 60 + 20);
  assert.deepStrictEqual(hoyTarde, ['20:30']);
});

test('cada producto tiene foto de Commons e ilustración de respaldo', () => {
  for (const p of PRODUCTOS) {
    assert.match(p.img, /^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/.+\?width=640$/, p.id);
    assert.strictEqual(p.respaldo, 'img/' + p.id + '.svg');
    assert.match(p.credito, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, p.id);
  }
});
