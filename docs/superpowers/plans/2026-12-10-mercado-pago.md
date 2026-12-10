# Mercado Pago (modo de prueba) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar la tarjeta simulada por el Checkout Pro de Mercado Pago en modo de prueba, con una función de servidor en Vercel que crea la preferencia.

**Architecture:** La lógica pura (armar la preferencia, leer el regreso) va en `js/mercadopago.js`, un módulo UMD que usan la página y el servidor. `api/crear-preferencia.js` es una función de Vercel que toma `MP_ACCESS_TOKEN` del entorno y llama a la API REST con `fetch`. La página guarda el pedido pendiente en `localStorage`, redirige y, al volver, muestra el resultado.

**Tech Stack:** JavaScript sin dependencias, Node 20+ (con `fetch` global), `node --test`, Vercel Functions y Playwright para la prueba en el navegador.

**Spec:** `docs/superpowers/specs/2026-12-10-mercado-pago-design.md`

## Global Constraints
- El Access Token solo vive en `process.env.MP_ACCESS_TOKEN`; nunca en el código ni en la página.
- El servidor nunca usa precios ni totales que mande el navegador.
- Moneda `MXN`, envío a domicilio de $50 como renglón aparte y límites de 5 por pastel y 20 por pan (de `carrito.js`).
- Número de pedido con el formato `LE-` seguido de 6 dígitos.
- `back_urls` hacia el origen publicado: `/?pago=exito`, `/?pago=fallo` y `/?pago=pendiente`, con `auto_return: "approved"`.
- Sin librerías nuevas. Textos en español y sin emojis.

## Review Focus
1. Un precio alterado en la petición: el servidor lo ignora y usa el del catálogo.
2. Regreso sin pedido pendiente (otro navegador o datos borrados): mensaje claro y nada se rompe.
3. Página abierta sin servidor (`file://` o Live Server): mensaje que indica abrir la versión publicada, y el efectivo sigue funcionando.
4. El cliente regresa de Mercado Pago sin pagar (sin parámetros): el carrito sigue intacto.
5. Doble clic en "Pagar con Mercado Pago": se manda una sola petición.

---

### Task 1: Lógica pura `js/mercadopago.js`

**Files:** Create `js/mercadopago.js` y `tests/mercadopago.test.js`.

**Interfaces (Produces):**
- `armarPreferencia(pedido, { productos, carrito, origen }) -> object`, donde `pedido = { items: [{ id, tamano, cantidad }], entrega: 'recoger'|'domicilio', folio }`. Rearma los renglones con `carrito.agregar` sobre `productos` (así descarta los inválidos y aplica los límites) y devuelve el cuerpo de la preferencia: `items: [{ id, title, quantity, unit_price, currency_id: 'MXN' }]` (más `{ id:'envio', title:'Envío a domicilio', quantity:1, unit_price:50 }` si es a domicilio), `external_reference: folio`, `back_urls` y `auto_return: 'approved'`. Lanza `Error` si no queda ningún producto válido, si la entrega no es válida o si el folio no cumple `^LE-\d{6}$`. El título de un pastel incluye su tamaño, por ejemplo "Pastel de chocolate (grande)".
- `leerRegreso(search: string) -> null | { resultado: 'exito'|'fallo'|'pendiente', status, paymentId, folio }`. Devuelve `null` si `pago` falta o no es uno de los tres valores.
- Exporta `module.exports` en Node y `window.MercadoPago` en el navegador.

- [ ] Escribir las pruebas: usa precios del catálogo aunque el pedido traiga `precio: 1`; 30 conchas pasan a 20; a domicilio agrega el renglón de envío de $50 y al recoger no; `currency_id` es `'MXN'`; las `back_urls` usan el origen; `external_reference` es el folio; lanza error con carrito vacío, con un id desconocido como único producto, con entrega `'dron'` y con folio `'X'`; `leerRegreso('?pago=exito&status=approved&payment_id=123&external_reference=LE-123456')` devuelve los cuatro campos; `''` y `'?pago=otro'` devuelven `null`.
- [ ] Correr `node --test tests/mercadopago.test.js` y confirmar que FALLA.
- [ ] Implementar.
- [ ] Correr las pruebas y confirmar que PASAN.
- [ ] Hacer commit.

### Task 2: Función de servidor `api/crear-preferencia.js`

**Files:** Create `api/crear-preferencia.js`, `tests/api.test.js` y `package.json` (con `"private": true` y el script `test` que lista los archivos de prueba).

**Interfaces:**
- Consumes: `armarPreferencia`, `PRODUCTOS` y `Carrito`.
- Produces: `module.exports = async (req, res)`. Solo acepta `POST` (si no, 405). Sin `MP_ACCESS_TOKEN` responde 500 con `{ error }`. Si `armarPreferencia` lanza error, responde 400. Llama a `fetch('https://api.mercadopago.com/checkout/preferences', { method:'POST', headers:{ Authorization:'Bearer '+token, 'Content-Type':'application/json' }, body })`. Si Mercado Pago responde con error, devuelve 502. Si todo sale bien, devuelve 200 con `{ id, url: init_point || sandbox_init_point }`. El origen es `https://` + `req.headers.host`.

- [ ] Escribir las pruebas con `req`/`res` falsos y `global.fetch` simulado: GET da 405; sin token da 500; cuerpo vacío da 400; con un pedido válido, el `fetch` recibe `Authorization: Bearer TEST` y `unit_price` del catálogo, y la respuesta es 200 con la `url`; una respuesta 401 de Mercado Pago da 502.
- [ ] Correr las pruebas y confirmar que FALLAN.
- [ ] Implementar.
- [ ] Correr las pruebas y confirmar que PASAN.
- [ ] Hacer commit.

### Task 3: Página (paso 2, redirección y regreso)

**Files:** Modify `index.html`, `js/app.js` y `css/estilos.css`. Delete `js/pago.js` y `tests/pago.test.js`.

- [ ] En el paso 2 dejar dos opciones: `metodo` igual a `mercadopago` (con el texto "Tarjeta, efectivo en tiendas y más") o `efectivo`. Quitar el formulario de tarjeta y las tarjetas de prueba. "Procesando" pasa a decir "Te estamos llevando a Mercado Pago…". Cambiar `pago.js` por `mercadopago.js`.
- [ ] Al enviar con Mercado Pago: desactivar el botón; guardar `{ folio, datos }` en `localStorage['la-espiga-pendiente']`; hacer `POST /api/crear-preferencia` con los items `{ id, tamano, cantidad }`, la entrega y el folio; si todo sale bien, ir a `location.href = url`. Si la página se abrió como `file:`, si hay un error de red o si la respuesta no es correcta, mostrar en `#rechazo` "Para pagar con Mercado Pago abre la versión publicada de la página." y reactivar el botón.
- [ ] Al cargar: `leerRegreso(location.search)`. Si es `exito` o `pendiente` y el folio coincide con el pedido pendiente, abrir la ventana con `confirmar(datos, { metodo:'mercadopago', estado, paymentId, folio })`, vaciar el carrito y borrar el pendiente. Si es `fallo`, abrir el paso 2 con "Mercado Pago no aprobó el pago. Puedes intentar de nuevo o pagar en efectivo." Si no hay pendiente, mostrar el aviso "No encontramos los datos de este pedido en este navegador." Siempre limpiar la dirección con `history.replaceState`.
- [ ] `confirmar` usa `pago.folio` cuando lo recibe. El texto del pago queda así: "Pago aprobado con Mercado Pago (prueba). Operación 123." o "Pago pendiente en Mercado Pago (prueba). Operación 123."
- [ ] Prueba en el navegador con `/api/crear-preferencia` simulado: redirección, regreso con éxito, regreso con fallo, `file:` sin servidor, doble clic y regreso sin pendiente. Recorrido de efectivo sin cambios.
- [ ] Hacer commit.

### Task 4: README y verificación
- [ ] Escribir en el README los pasos: cuenta de Mercado Pago, aplicación de Checkout Pro, cuentas de prueba (vendedor y comprador), Access Token de prueba, GitHub, importar en Vercel, variable `MP_ACCESS_TOKEN`, compra en incógnito con el comprador de prueba y cómo revisar la tarjeta de prueba en el panel.
- [ ] Correr todas las pruebas y confirmar que pasan; recorrer los 5 puntos de Review Focus.
- [ ] Hacer commit y empacar el proyecto.
