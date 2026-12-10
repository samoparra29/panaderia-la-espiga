# Pago con Mercado Pago en modo de prueba: diseño

## Para qué
Es para la exposición. En vez del formulario de tarjeta simulado, el público verá la pantalla de pago real de Mercado Pago, en su modo de prueba, sin que se mueva dinero.

## Metas
- En el paso 2 hay dos opciones: **Mercado Pago** y **Efectivo** (al recoger o al recibir).
- Con "Pagar con Mercado Pago", la página manda al cliente al Checkout Pro de Mercado Pago con el total exacto del carrito, incluidos los $50 de envío si aplica.
- Al regresar de Mercado Pago:
  - **Aprobado:** confirmación con número de pedido, resumen y "Pago aprobado con Mercado Pago". El carrito se vacía.
  - **Rechazado:** vuelve al paso de pago con un aviso y el carrito intacto.
  - **Pendiente:** por ejemplo, un pago en tienda. La confirmación dice "pago pendiente".
- Sin servidor (doble clic o Live Server), la página sigue funcionando y el botón de Mercado Pago explica que hay que abrir la versión publicada.

## No incluye
- Cobros reales ni credenciales de producción.
- Notificaciones o webhooks de Mercado Pago. Para la demostración bastan los datos con los que regresa el cliente; una tienda real sí los necesitaría.
- Base de datos de pedidos.

## Lo que la haría fallar
- La clave privada (Access Token) visible en la página o guardada en el código.
- Que el servidor confíe en los precios que manda el navegador.

## Formas consideradas
1. Dejar el pago simulado. No necesita internet ni cuentas, pero no muestra una pasarela real.
2. **Mercado Pago real en modo de prueba, reemplazando la tarjeta simulada (la que elegiste).**
3. Las dos cosas juntas. Da respaldo si falla el internet, pero es más trabajo.

## Cómo se construye (decisiones mías, puedes corregirlas)
- **Hosting:** Vercel, gratis. Sirve la página y una función de servidor `api/crear-preferencia.js`. Se publica importando el proyecto desde GitHub. La clave va en la variable de entorno `MP_ACCESS_TOKEN`, nunca en el código.
- **Servidor:** recibe `{ items: [{id, tamano, cantidad}], entrega }`. Rearma cada renglón con los precios del catálogo y los límites de `carrito.js` (los mismos archivos que usa la página), y agrega "Envío a domicilio" como un renglón de $50 si aplica. Crea la preferencia con `POST https://api.mercadopago.com/checkout/preferences`, en pesos (`MXN`), con `external_reference` igual al número de pedido `LE-xxxxxx`, `back_urls` a la propia página (`?pago=exito`, `fallo` o `pendiente`) y `auto_return: approved`. Devuelve la dirección de pago (`init_point`). No usa librerías: solo `fetch`.
- **Página:** antes de salir a Mercado Pago, guarda los datos de entrega y el número de pedido en el navegador. Al regresar, lee `pago`, `status`, `payment_id` y `external_reference`, muestra el resultado y limpia la dirección.
- **Se retira** el formulario de tarjeta simulado y sus tarjetas de prueba (`js/pago.js`), porque la opción 2 lo reemplaza.
- **Pruebas:** pruebas automáticas de la función que arma la preferencia y del servidor con Mercado Pago simulado, y prueba en el navegador con el servidor simulado. Desde aquí no puedo conectarme a Mercado Pago, así que la primera compra de prueba real la harías tú después de publicar.
- **Tus pasos**, que quedarán en el README: crear la cuenta de Mercado Pago, crear la aplicación de Checkout Pro, crear las cuentas de prueba (vendedor y comprador), copiar el Access Token de prueba, subir el proyecto a GitHub, importarlo en Vercel, poner `MP_ACCESS_TOKEN` y hacer una compra de prueba en incógnito con el comprador de prueba.

## Después
- Actualizar el guion (parte 3) y el ensayo, que hoy describen el pago simulado.

## Riesgos para la exposición
- Depende del internet del salón.
- Mercado Pago tarda hasta 40 segundos en regresar solo al sitio; también se puede usar su botón "Volver al sitio".
- Hay que iniciar sesión con el comprador de prueba antes de presentar.
