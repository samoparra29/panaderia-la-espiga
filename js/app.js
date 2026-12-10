// Interfaz: dibuja el catálogo, el carrito y el pago usando window.Carrito.
(function () {
  const C = window.Carrito;
  const MP = window.MercadoPago;
  const T = window.Transferencia;
  const CUENTA = window.CONFIG_PAGO && window.CONFIG_PAGO.transferencia;
  const PRODUCTOS = window.PRODUCTOS;
  const $ = sel => document.querySelector(sel);

  const SUCURSALES = [
    { id: 'centro', nombre: 'Sucursal Centro' },
  ];
  const HORARIO = [
    ['Lunes a sábado', '7:00 a 21:00'],
    ['Domingo', '8:00 a 14:00'],
  ];
  const NOMBRE_TAMANO = { chico: 'Chico', mediano: 'Mediano', grande: 'Grande' };
  const PERSONAS = { chico: '8 a 10 personas', mediano: '15 a 20 personas', grande: '25 a 30 personas' };

  let almacen;
  try { almacen = window.localStorage; } catch (e) { almacen = null; }
  const storageSeguro = almacen || { getItem: () => null, setItem: () => {} };

  let estado = C.cargar(storageSeguro, PRODUCTOS);
  let filtro = 'todo';

  const dinero = n => '$' + n.toLocaleString('es-MX');
  const escapar = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function hoyLocal() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // ---------- Aviso flotante ----------
  let temporizador;
  function avisar(texto, alerta) {
    const el = $('#aviso');
    el.textContent = texto;
    el.classList.toggle('alerta', !!alerta);
    el.classList.add('visible');
    clearTimeout(temporizador);
    temporizador = setTimeout(() => el.classList.remove('visible'), alerta ? 4200 : 2200);
  }

  function actualizar(nuevo, aviso) {
    estado = nuevo;
    C.guardar(storageSeguro, estado);
    pintarCarrito();
    if (aviso) avisar(aviso, true);
  }

  // Foto con respaldo: si no carga (sin internet), muestra la ilustración.
  function htmlFoto(src, id, alt, clase) {
    return `<img src="${src}" alt="${escapar(alt)}" class="${clase}" loading="lazy" referrerpolicy="no-referrer"
      onerror="this.onerror=null;this.classList.add('es-respaldo');this.src='img/${id}.svg'">`;
  }

  // ---------- Selector de cantidad reutilizable ----------
  function htmlCantidad(valor, max, etiqueta) {
    return `<div class="cantidad">
      <button type="button" data-paso="-1" aria-label="Quitar uno">&minus;</button>
      <input type="number" min="1" max="${max}" value="${valor}" aria-label="${escapar(etiqueta)}">
      <button type="button" data-paso="1" aria-label="Agregar uno">+</button>
    </div>`;
  }

  // ---------- Catálogo ----------
  function pintarCatalogo() {
    const lista = PRODUCTOS.filter(p => filtro === 'todo' || p.tipo === filtro);
    $('#rejilla').innerHTML = lista.map(p => {
      const max = C.LIMITES[p.tipo];
      const precio = p.tipo === 'pastel'
        ? `<div class="tamanos" role="radiogroup" aria-label="Tamaño">
            ${Object.entries(p.tamanos).map(([t, v], i) =>
              `<button type="button" class="tamano${i === 1 ? ' activo' : ''}" data-tamano="${t}" role="radio" aria-checked="${i === 1}" title="${PERSONAS[t]}">
                ${NOMBRE_TAMANO[t]}<span>${dinero(v)}</span></button>`).join('')}
          </div>`
        : `<div class="tarjeta__precio">${dinero(p.precio)} <small>por pieza</small></div>`;
      return `<article class="tarjeta" data-id="${p.id}">
        <div class="tarjeta__imagen">
          ${htmlFoto(p.img, p.id, p.nombre, 'foto')}
          <a class="credito" href="${p.credito}" target="_blank" rel="noopener" title="Ver autor y licencia">Foto: Wikimedia Commons</a>
        </div>
        <div class="tarjeta__cuerpo">
          <h3>${escapar(p.nombre)}</h3>
          <p class="tarjeta__desc">${escapar(p.descripcion)}</p>
          ${precio}
          <div class="tarjeta__acciones">
            ${htmlCantidad(1, max, 'Cantidad de ' + p.nombre)}
            <button type="button" class="boton boton--principal" data-agregar>Agregar</button>
          </div>
        </div>
      </article>`;
    }).join('');
  }

  function ajustarCampo(input, paso) {
    const max = Number(input.max) || 99;
    let n = Math.floor(Number(input.value)) || 0;
    n += paso;
    if (n < 1) n = 1;
    if (n > max) {
      n = max;
      return { n, excedido: true };
    }
    return { n, excedido: false };
  }

  $('#rejilla').addEventListener('click', ev => {
    const tarjeta = ev.target.closest('.tarjeta');
    if (!tarjeta) return;
    const producto = PRODUCTOS.find(p => p.id === tarjeta.dataset.id);

    const tam = ev.target.closest('.tamano');
    if (tam) {
      tarjeta.querySelectorAll('.tamano').forEach(b => {
        const activo = b === tam;
        b.classList.toggle('activo', activo);
        b.setAttribute('aria-checked', activo);
      });
      return;
    }

    const paso = ev.target.closest('[data-paso]');
    if (paso) {
      const input = tarjeta.querySelector('.cantidad input');
      const r = ajustarCampo(input, Number(paso.dataset.paso));
      input.value = r.n;
      if (r.excedido) avisar(`El máximo por pedido es ${C.LIMITES[producto.tipo]} ${producto.tipo === 'pastel' ? 'pasteles iguales' : 'piezas'}.`, true);
      return;
    }

    if (ev.target.closest('[data-agregar]')) {
      const input = tarjeta.querySelector('.cantidad input');
      const cant = Math.max(1, Math.floor(Number(input.value)) || 1);
      const tamBtn = tarjeta.querySelector('.tamano.activo');
      const tamano = producto.tipo === 'pastel' ? tamBtn.dataset.tamano : null;
      const r = C.agregar(estado, producto, tamano, cant);
      const limitado = input.dataset.limitado === '1';
      delete input.dataset.limitado;
      actualizar(r.estado, r.aviso);
      if (!r.aviso && limitado) avisar(`Agregaste ${cant}, que es el máximo por pedido de ${producto.nombre.toLowerCase()}.`, true);
      else if (!r.aviso) avisar(`Agregaste ${cant} ${producto.nombre.toLowerCase()}${tamano ? ' (' + NOMBRE_TAMANO[tamano].toLowerCase() + ')' : ''} a tu pedido.`);
      input.value = 1;
      const cont = $('#contador');
      cont.classList.remove('salta'); void cont.offsetWidth; cont.classList.add('salta');
    }
  });

  $('#rejilla').addEventListener('change', ev => {
    const input = ev.target.closest('.cantidad input');
    if (!input) return;
    const max = Number(input.max);
    let n = Math.floor(Number(input.value)) || 1;
    if (n < 1) n = 1;
    if (n > max) { n = max; input.dataset.limitado = '1'; avisar(`El máximo por pedido es ${max}.`, true); }
    else delete input.dataset.limitado;
    input.value = n;
  });

  document.querySelectorAll('.filtro').forEach(btn => btn.addEventListener('click', () => ponerFiltro(btn.dataset.filtro)));
  document.querySelectorAll('[data-ir-filtro]').forEach(a => a.addEventListener('click', () => ponerFiltro(a.dataset.irFiltro)));

  function ponerFiltro(f) {
    filtro = f;
    document.querySelectorAll('.filtro').forEach(b => {
      const activo = b.dataset.filtro === f;
      b.classList.toggle('activo', activo);
      b.setAttribute('aria-selected', activo);
    });
    pintarCatalogo();
  }

  // ---------- Carrito ----------
  function pintarCarrito() {
    $('#contador').textContent = C.piezas(estado);
    $('#subtotal').textContent = dinero(C.subtotal(estado));
    $('#irPago').disabled = estado.items.length === 0;

    if (!estado.items.length) {
      $('#listaCarrito').innerHTML = `<div class="carrito__vacio">
        <img src="img/bolillo.svg" alt="">
        <p>Tu pedido está vacío.<br>Agrega algo del catálogo para empezar.</p>
      </div>`;
      return;
    }
    $('#listaCarrito').innerHTML = estado.items.map(i => `
      <div class="renglon" data-clave="${i.clave}">
        ${htmlFoto(i.img, i.id, '', 'renglon__foto')}
        <div>
          <div class="renglon__nombre">${escapar(i.nombre)}</div>
          <div class="renglon__detalle">${i.tamano ? 'Tamaño ' + NOMBRE_TAMANO[i.tamano].toLowerCase() + ' · ' : ''}${dinero(i.precio)} c/u</div>
          <div class="renglon__controles">
            ${htmlCantidad(i.cantidad, C.LIMITES[i.tipo], 'Cantidad de ' + i.nombre)}
            <button type="button" class="quitar">Quitar</button>
          </div>
        </div>
        <div class="renglon__importe">${dinero(i.precio * i.cantidad)}</div>
      </div>`).join('');
  }

  $('#listaCarrito').addEventListener('click', ev => {
    const renglon = ev.target.closest('.renglon');
    if (!renglon) return;
    const clave = renglon.dataset.clave;
    if (ev.target.closest('.quitar')) { actualizar(C.quitar(estado, clave)); return; }
    const paso = ev.target.closest('[data-paso]');
    if (paso) {
      const item = estado.items.find(i => i.clave === clave);
      const r = C.cambiarCantidad(estado, clave, item.cantidad + Number(paso.dataset.paso));
      actualizar(r.estado, r.aviso);
    }
  });

  $('#listaCarrito').addEventListener('change', ev => {
    const input = ev.target.closest('.cantidad input');
    if (!input) return;
    const clave = input.closest('.renglon').dataset.clave;
    const r = C.cambiarCantidad(estado, clave, input.value);
    actualizar(r.estado, r.aviso);
  });

  function abrirCarrito() {
    $('#carrito').classList.add('abierto');
    $('#carrito').setAttribute('aria-hidden', 'false');
    $('#velo').hidden = false;
  }
  function cerrarCarrito() {
    $('#carrito').classList.remove('abierto');
    $('#carrito').setAttribute('aria-hidden', 'true');
    $('#velo').hidden = true;
  }
  $('#abrirCarrito').addEventListener('click', abrirCarrito);
  $('#cerrarCarrito').addEventListener('click', cerrarCarrito);
  $('#velo').addEventListener('click', cerrarCarrito);

  // ---------- Sucursal ----------
  $('#listaSucursales').innerHTML = SUCURSALES.map(s => `
    <article class="sucursal">
      <h3>${s.nombre}</h3>
      <dl>${HORARIO.map(([d, h]) => `<dt>${d}</dt><dd>${h}</dd>`).join('')}</dl>
    </article>`).join('');

  // ---------- Pago ----------
  const form = $('#formPago');
  form.sucursal.innerHTML = (SUCURSALES.length > 1 ? '<option value="">Elige una sucursal</option>' : '') +
    SUCURSALES.map(s => `<option value="${s.id}">${s.nombre}</option>`).join('');

  // Hoy, o el siguiente día si ya no quedan horarios para recoger hoy.
  function primerDiaConHorario() {
    const ahora = new Date();
    const minimo = ahora.getHours() * 60 + ahora.getMinutes();
    if (C.horasRecoger(hoyLocal(), minimo).length) return hoyLocal();
    const manana = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1);
    return manana.getFullYear() + '-' + String(manana.getMonth() + 1).padStart(2, '0') + '-' + String(manana.getDate()).padStart(2, '0');
  }

  function pintarHoras() {
    const anterior = form.hora.value;
    const ahora = new Date();
    const minimo = form.fecha.value === hoyLocal() ? ahora.getHours() * 60 + ahora.getMinutes() : null;
    const opciones = form.fecha.value ? C.horasRecoger(form.fecha.value, minimo) : [];
    form.hora.innerHTML = opciones.length
      ? '<option value="">Elige la hora</option>' + opciones.map(t => `<option${t === anterior ? ' selected' : ''}>${t}</option>`).join('')
      : '<option value="">No hay horarios ese día, elige otro</option>';
  }
  form.fecha.addEventListener('change', pintarHoras);

  function entregaActual() { return form.entrega.value; }

  function pintarResumen() {
    const dom = entregaActual() === 'domicilio';
    $('#camposRecoger').hidden = dom;
    $('#camposDomicilio').hidden = !dom;
    $('#resumenPago').innerHTML = `
      <div class="fila-total"><span>Productos (${C.piezas(estado)})</span><span>${dinero(C.subtotal(estado))}</span></div>
      <div class="fila-total"><span>Envío</span><span>${dom ? dinero(C.COSTO_ENVIO) : 'Gratis'}</span></div>
      <div class="fila-total fila-total--grande"><span>Total</span><strong>${dinero(C.total(estado, entregaActual()))}</strong></div>`;
  }
  form.addEventListener('change', ev => { if (ev.target.name === 'entrega') { limpiarErrores(); pintarResumen(); } });

  function limpiarErrores() {
    form.querySelectorAll('.campo.con-error').forEach(c => c.classList.remove('con-error'));
    form.querySelectorAll('.campo__error').forEach(e => e.remove());
  }

  function abrirPago() {
    if (!estado.items.length) return;
    cerrarCarrito();
    form.hidden = false;
    formMetodo.hidden = true;
    $('#procesando').hidden = true;
    $('#confirmacion').hidden = true;
    reiniciarPaso2();
    form.fecha.min = hoyLocal();
    if (!form.fecha.value || form.fecha.value < hoyLocal()) form.fecha.value = primerDiaConHorario();
    pintarHoras();
    limpiarErrores();
    pintarResumen();
    mostrarModal();
  }
  function mostrarModal() {
    $('#modal').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function cerrarPago() {
    if (procesando) return;
    reiniciarPaso2();
    $('#modal').hidden = true;
    document.body.style.overflow = '';
  }
  $('#irPago').addEventListener('click', abrirPago);
  $('#cerrarModal').addEventListener('click', cerrarPago);
  $('#modal').addEventListener('click', ev => { if (ev.target.id === 'modal') cerrarPago(); });
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape') return;
    if (!$('#modal').hidden) cerrarPago(); else cerrarCarrito();
  });

  form.addEventListener('submit', ev => {
    ev.preventDefault();
    limpiarErrores();
    const datos = Object.fromEntries(new FormData(form));
    const errores = C.validarEntrega(datos, hoyLocal());
    const campos = Object.keys(errores);
    if (campos.length) {
      campos.forEach(nombre => {
        const campo = form.elements[nombre].closest('.campo');
        campo.classList.add('con-error');
        campo.insertAdjacentHTML('beforeend', `<span class="campo__error">${errores[nombre]}</span>`);
      });
      form.elements[campos[0]].focus();
      return;
    }
    datosEntrega = datos;
    irAPaso2();
  });

  // ---------- Paso 2: forma de pago ----------
  const formMetodo = $('#formMetodo');
  const LLAVE_PENDIENTE = 'la-espiga-pendiente';
  const SIN_SERVIDOR = 'Para pagar con Mercado Pago abre la versión publicada de la página. Mientras tanto puedes pagar en efectivo.';
  let datosEntrega = null;
  let procesando = false;

  function metodoActual() { return formMetodo.metodo.value; }

  function pintarPaso2() {
    const metodo = metodoActual();
    const dom = datosEntrega.entrega === 'domicilio';
    $('#textoEfectivo').textContent = dom ? 'Al recibir tu pedido' : 'Al recoger tu pedido';
    $('#notaMercadoPago').hidden = metodo !== 'mercadopago';
    $('#notaTransferencia').hidden = metodo !== 'transferencia';
    const total = dinero(C.total(estado, datosEntrega.entrega));
    $('#botonPagar').textContent = metodo === 'mercadopago' ? 'Pagar ' + total + ' con Mercado Pago'
      : metodo === 'transferencia' ? 'Ver datos para depositar ' + total
      : 'Confirmar pedido';
    $('#resumenMetodo').innerHTML = `
      <div class="fila-total"><span>Productos (${C.piezas(estado)})</span><span>${dinero(C.subtotal(estado))}</span></div>
      <div class="fila-total"><span>Envío</span><span>${dom ? dinero(C.COSTO_ENVIO) : 'Gratis'}</span></div>
      <div class="fila-total fila-total--grande"><span>Total a pagar</span><strong>${total}</strong></div>`;
  }

  function irAPaso2() {
    form.hidden = true;
    formMetodo.hidden = false;
    $('#rechazo').hidden = true;
    pintarPaso2();
    $('.modal__caja').scrollTop = 0;
  }

  // Mercado Pago solo aparece si el servidor tiene el token configurado.
  let mpDisponible = false;
  function metodoInicial() { return mpDisponible ? 'mercadopago' : (CUENTA ? 'transferencia' : 'efectivo'); }
  async function checarMercadoPago() {
    if (location.protocol === 'file:') return;
    try {
      const r = await fetch('/api/crear-preferencia', { signal: AbortSignal.timeout(5000) });
      const datos = await r.json();
      mpDisponible = r.ok && datos.mercadoPago === true;
    } catch (e) { mpDisponible = false; }
    $('#opcionMercadoPago').hidden = !mpDisponible;
    if (formMetodo.hidden) formMetodo.metodo.value = metodoInicial();
  }
  $('#opcionTransferencia').hidden = !CUENTA;

  function reiniciarPaso2() {
    formMetodo.metodo.value = metodoInicial();
    $('#rechazo').hidden = true;
    $('#botonPagar').disabled = false;
  }

  function avisarRechazo(html) {
    const el = $('#rechazo');
    el.innerHTML = html;
    el.hidden = false;
  }

  $('#volverEntrega').addEventListener('click', () => {
    formMetodo.hidden = true;
    form.hidden = false;
  });

  formMetodo.addEventListener('change', ev => {
    if (ev.target.name === 'metodo') { $('#rechazo').hidden = true; pintarPaso2(); }
  });

  // Pedido pendiente: se guarda antes de salir a Mercado Pago para mostrarlo al volver.
  function guardarPendiente(p) { try { localStorage.setItem(LLAVE_PENDIENTE, JSON.stringify(p)); } catch (e) { /* sin storage */ } }
  function leerPendiente() { try { return JSON.parse(localStorage.getItem(LLAVE_PENDIENTE)); } catch (e) { return null; } }
  function borrarPendiente() { try { localStorage.removeItem(LLAVE_PENDIENTE); } catch (e) { /* sin storage */ } }
  const nuevoFolio = () => 'LE-' + String(Math.floor(Math.random() * 1e6)).padStart(6, '0');

  async function irAMercadoPago() {
    if (location.protocol === 'file:') { avisarRechazo(SIN_SERVIDOR); return; }
    procesando = true;
    $('#botonPagar').disabled = true;
    const folio = nuevoFolio();
    guardarPendiente({ folio, datos: datosEntrega });
    formMetodo.hidden = true;
    $('#procesando').hidden = false;
    try {
      const r = await fetch('/api/crear-preferencia', {
        method: 'POST',
        signal: AbortSignal.timeout(15000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: estado.items.map(i => ({ id: i.id, tamano: i.tamano, cantidad: i.cantidad })),
          entrega: datosEntrega.entrega,
          folio,
        }),
      });
      if (r.status === 404 || r.status === 405) throw new Error('sin-servidor');
      const datos = await r.json().catch(() => { throw new Error('sin-servidor'); });
      if (!r.ok || !datos.url) throw new Error(datos.error || 'Inténtalo de nuevo en un momento.');
      location.href = datos.url;
    } catch (e) {
      liberarPaso2();
      if (e.name === 'TimeoutError' || e.name === 'AbortError') {
        avisarRechazo('<strong>Mercado Pago tardó demasiado en responder.</strong> Inténtalo de nuevo o paga en efectivo.');
      } else {
        avisarRechazo(e.message === 'sin-servidor' || e instanceof TypeError
          ? SIN_SERVIDOR
          : `<strong>No se pudo iniciar el pago.</strong> ${escapar(e.message)}`);
      }
    }
  }

  // Deja el paso 2 listo para intentar otra vez.
  function liberarPaso2() {
    procesando = false;
    borrarPendiente();
    $('#procesando').hidden = true;
    formMetodo.hidden = false;
    $('#botonPagar').disabled = false;
  }

  // Si el cliente regresa con "Atrás" desde Mercado Pago, el navegador puede
  // restaurar la página tal como estaba (con "Te estamos llevando…"): se libera.
  window.addEventListener('pageshow', ev => {
    if (ev.persisted && procesando) liberarPaso2();
  });

  formMetodo.addEventListener('submit', ev => {
    ev.preventDefault();
    if (procesando) return;
    $('#rechazo').hidden = true;
    if (metodoActual() === 'efectivo' || metodoActual() === 'transferencia') {
      confirmar(datosEntrega, { metodo: metodoActual() });
      return;
    }
    irAMercadoPago();
  });

  // Regreso desde Mercado Pago (?pago=exito|fallo|pendiente)
  function atenderRegreso() {
    const r = MP.leerRegreso(location.search);
    if (!r) return;
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* sin history */ }
    const pend = leerPendiente();
    if (!pend || !pend.datos || (r.folio && r.folio !== pend.folio)) {
      avisar('No encontramos los datos de este pedido en este navegador.', true);
      return;
    }
    borrarPendiente();
    datosEntrega = pend.datos;
    if (r.resultado === 'fallo' || !estado.items.length) {
      if (!estado.items.length) { avisar('Tu carrito está vacío.', true); return; }
      abrirPago();
      irAPaso2();
      avisarRechazo('<strong>Mercado Pago no aprobó el pago.</strong> Puedes intentar de nuevo o pagar en efectivo.');
      return;
    }
    mostrarModal();
    confirmar(pend.datos, { metodo: 'mercadopago', estado: r.resultado, paymentId: r.paymentId, folio: pend.folio });
  }

  function confirmar(datos, pago) {
    const folio = pago.folio || nuevoFolio();
    const dom = datos.entrega === 'domicilio';
    let entrega;
    if (dom) {
      entrega = `<p><strong>Envío a domicilio</strong> para ${escapar(datos.nombre)}<br>${escapar(datos.calle)}, col. ${escapar(datos.colonia)}</p>`;
    } else {
      const suc = SUCURSALES.find(s => s.id === datos.sucursal).nombre;
      const fecha = new Date(datos.fecha + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
      entrega = `<p><strong>Recoger en ${suc}</strong><br>El ${fecha} a las ${datos.hora}. A nombre de ${escapar(datos.nombreRecoge)}.</p>`;
    }
    $('#folio').textContent = folio;
    $('#detalleConfirmacion').innerHTML = entrega +
      `<ul>${estado.items.map(i => `<li>${i.cantidad} × ${escapar(i.nombre)}${i.tamano ? ' (' + NOMBRE_TAMANO[i.tamano].toLowerCase() + ')' : ''}</li>`).join('')}</ul>
       <p style="margin:10px 0 0"><strong>Total: ${dinero(C.total(estado, datos.entrega))}</strong></p>
       <p class="confirmacion__pago${pago.estado === 'pendiente' || pago.metodo === 'transferencia' ? ' es-pendiente' : ''}">${textoPago(pago, dom)}</p>`
      + (pago.metodo === 'transferencia' ? htmlDeposito(folio, C.total(estado, datos.entrega)) : '');
    form.hidden = true;
    formMetodo.hidden = true;
    $('#procesando').hidden = true;
    reiniciarPaso2();
    $('#confirmacion').hidden = false;
    form.reset();
    actualizar({ items: [] });
  }
  // Bloque con los datos para depositar, más copiar y enviar por WhatsApp.
  let mensajeDeposito = '';
  function htmlDeposito(folio, total) {
    mensajeDeposito = T.mensajeTransferencia({ folio, total, cuenta: CUENTA });
    return `<div class="datos-deposito">
      <p class="datos-deposito__titulo">Datos para depositar o transferir</p>
      ${CUENTA.esEjemplo ? '<p class="datos-deposito__aviso">Datos de ejemplo: no deposites a esta cuenta.</p>' : ''}
      <dl>
        <dt>Monto</dt><dd><strong>${dinero(total)}</strong></dd>
        <dt>Banco</dt><dd>${escapar(CUENTA.banco)}</dd>
        <dt>Titular</dt><dd>${escapar(CUENTA.titular)}</dd>
        <dt>CLABE</dt><dd class="datos-deposito__clabe">${escapar(T.formatearClabe(CUENTA.clabe))}</dd>
        <dt>Referencia</dt><dd>${escapar(folio)}</dd>
      </dl>
      <div class="datos-deposito__botones">
        <button type="button" class="boton boton--secundario" id="copiarDatos">Copiar datos</button>
        <a class="boton boton--whatsapp" id="enviarWhatsApp" href="${T.enlaceWhatsApp(mensajeDeposito)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
      </div>
    </div>`;
  }

  async function copiarTexto(texto) {
    try { await navigator.clipboard.writeText(texto); return true; } catch (e) {
      const t = document.createElement('textarea');
      t.value = texto; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      t.remove();
      return ok;
    }
  }
  $('#confirmacion').addEventListener('click', async ev => {
    if (!ev.target.closest('#copiarDatos')) return;
    const ok = await copiarTexto(mensajeDeposito);
    avisar(ok ? 'Datos copiados. Pégalos en la app de tu banco.' : 'No se pudo copiar; selecciona los datos y cópialos a mano.', !ok);
  });

  function textoPago(pago, dom) {
    if (pago.metodo === 'transferencia') {
      return 'Pendiente de pago: preparamos tu pedido cuando confirmemos tu depósito.';
    }
    const op = pago.paymentId ? ` Operación ${escapar(pago.paymentId)}.` : '';
    if (pago.metodo === 'mercadopago') {
      return pago.estado === 'pendiente'
        ? 'Pago pendiente en Mercado Pago (prueba).' + op
        : 'Pago aprobado con Mercado Pago (prueba).' + op;
    }
    return `Pagas en efectivo ${dom ? 'al recibir tu pedido' : 'al recogerlo'}.`;
  }
  $('#terminar').addEventListener('click', cerrarPago);

  // Al corregir un campo, se quita su mensaje de error.
  [form].forEach(f => f.addEventListener('input', ev => {
    const campo = ev.target.closest('.campo.con-error');
    if (!campo) return;
    campo.classList.remove('con-error');
    const err = campo.querySelector('.campo__error');
    if (err) err.remove();
  }));

  pintarCatalogo();
  pintarCarrito();
  atenderRegreso();
  checarMercadoPago();
})();
