// Pago por transferencia o depósito: textos y enlace para WhatsApp.
(function (global) {
  const dinero = n => '$' + Number(n).toLocaleString('es-MX');

  function formatearClabe(clabe) {
    return String(clabe || '').replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  // Texto con los datos para pagar; es el mismo que se copia y se manda por WhatsApp.
  function mensajeTransferencia({ folio, total, cuenta }) {
    const lineas = [
      `Panadería La Espiga · Pedido ${folio}`,
      `Monto a depositar: ${dinero(total)}`,
      `Banco: ${cuenta.banco}`,
      `Titular: ${cuenta.titular}`,
      `CLABE: ${formatearClabe(cuenta.clabe)}`,
      `Referencia: ${folio}`,
    ];
    if (cuenta.esEjemplo) lineas.push('Datos de ejemplo: no deposites a esta cuenta.');
    return lineas.join('\n');
  }

  const enlaceWhatsApp = texto => 'https://wa.me/?text=' + encodeURIComponent(texto);

  const api = { formatearClabe, mensajeTransferencia, enlaceWhatsApp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.Transferencia = api;
})(this);
