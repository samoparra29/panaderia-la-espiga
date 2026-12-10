const test = require('node:test');
const assert = require('node:assert');
const T = require('../js/transferencia.js');

const cuenta = { banco: 'Banco de ejemplo', titular: 'Panadería La Espiga', clabe: '000000000000000000', esEjemplo: true };

test('formatearClabe agrupa de 4 en 4 y quita lo que no es dígito', () => {
  assert.strictEqual(T.formatearClabe('012 180-001234567891'), '0121 8000 1234 5678 91');
  assert.strictEqual(T.formatearClabe(''), '');
});

test('mensajeTransferencia lleva monto, referencia, CLABE y aviso de ejemplo', () => {
  const m = T.mensajeTransferencia({ folio: 'LE-123456', total: 1250, cuenta });
  assert.match(m, /LE-123456/);
  assert.match(m, /\$1,250/);
  assert.match(m, /0000 0000 0000 0000 00/);
  assert.match(m, /Banco de ejemplo/);
  assert.match(m, /Panadería La Espiga/);
  assert.match(m, /ejemplo/i);
});

test('sin aviso de ejemplo cuando la cuenta es real', () => {
  const m = T.mensajeTransferencia({ folio: 'LE-123456', total: 14, cuenta: { ...cuenta, esEjemplo: false } });
  assert.doesNotMatch(m, /no deposites/i);
});

test('enlaceWhatsApp codifica el texto completo', () => {
  const url = T.enlaceWhatsApp('Hola & adiós\nLE-1');
  assert.strictEqual(url, 'https://wa.me/?text=' + encodeURIComponent('Hola & adiós\nLE-1'));
});
