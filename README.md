# Panadería La Espiga (demostración)

Tienda en línea de demostración con catálogo, carrito, entrega en sucursal o a domicilio, y pago con **Mercado Pago en modo de prueba**, en el que no se cobra dinero real.

- Formas de pago: **transferencia o depósito** (con botón para copiar los datos y para enviarlos por WhatsApp), **efectivo** y **Mercado Pago**. Mercado Pago solo aparece cuando la variable `MP_ACCESS_TOKEN` está configurada en Vercel.
- Con doble clic en `index.html` (o con Live Server) funciona todo menos Mercado Pago.
- Para pagar con Mercado Pago, la página tiene que estar publicada en internet (por ejemplo, en Vercel), porque Mercado Pago no regresa a direcciones locales como `localhost`.

## Archivos

- `js/productos.js`: catálogo, precios, tamaños y fotos.
- `js/carrito.js`: lógica del carrito, límites (5 pasteles, 20 piezas de pan), envío ($50), horarios y validación.
- `js/mercadopago.js`: arma la preferencia de pago y lee el resultado cuando el cliente regresa de Mercado Pago.
- `api/crear-preferencia.js`: función de servidor (Vercel). Recalcula los precios con el catálogo y crea el pago en Mercado Pago. La clave privada solo se lee de la variable `MP_ACCESS_TOKEN`.
- `js/config.js`: datos de la cuenta para transferencia o depósito. **Vienen de ejemplo** (CLABE de ceros, con el aviso "no deposites"). Para usar una cuenta real, cambia banco, titular y CLABE y pon `esEjemplo: false`.
- `js/transferencia.js`: arma el texto con los datos para depositar y el enlace de WhatsApp.
- `js/app.js`: todo lo que se ve en pantalla.
- `css/estilos.css`: colores y estilos (las variables de color están al inicio).
- `img/`: ilustraciones de respaldo para cuando una foto no carga.
- Las fotos se cargan desde Wikimedia Commons, con licencias libres. Cada una enlaza a su autor y su licencia.

## Configurar Mercado Pago (modo de prueba)

1. **Cuenta.** Entra a [Mercado Pago Developers](https://www.mercadopago.com.mx/developers) con una cuenta de Mercado Pago (o crea una).
2. **Aplicación.** En **Tus integraciones**, crea una aplicación para pagos en línea con **Checkout Pro**.
3. **Cuentas de prueba.** En la aplicación, ve a **Cuentas de prueba** y crea dos: una de **vendedor** y una de **comprador**. Guarda el usuario y la contraseña de cada una.
4. **Access Token de prueba.** En **Tus integraciones > Datos de integración > Pruebas > Credenciales de prueba**, copia el **Access Token** (empieza con `APP_USR`). No lo compartas ni lo pegues en ningún archivo del proyecto.

## Publicar en Vercel

1. **GitHub.** Crea un repositorio en [GitHub](https://github.com) y sube todos los archivos de esta carpeta (en el repositorio: *Add file > Upload files*, y arrastra la carpeta).
2. **Vercel.** Entra a [Vercel](https://vercel.com) con tu cuenta de GitHub. Elige *Add New… > Project* e importa el repositorio. En *Framework Preset* deja **Other**.
3. **Variable.** Antes de dar *Deploy*, abre *Environment Variables* y agrega:
   - Nombre: `MP_ACCESS_TOKEN`
   - Valor: el Access Token de prueba del paso 4
4. **Deploy.** Vercel te da una dirección como `https://panaderia-la-espiga.vercel.app`. Esa es la página que vas a usar en la exposición.

Si cambias la variable después, vuelve a publicar desde Vercel (*Deployments > Redeploy*) para que tome el valor nuevo.

## Hacer una compra de prueba

1. Abre una **ventana de incógnito**.
2. Abre tu página de Vercel, agrega productos y llega al paso 2.
3. Elige **Mercado Pago** y da clic en **Pagar … con Mercado Pago**.
4. En Mercado Pago, inicia sesión con la **cuenta de prueba de comprador** y paga con una de las **tarjetas de prueba** que aparecen en tu panel (*Tus integraciones > tu aplicación > Prueba > Tarjetas de prueba*). El nombre del titular decide el resultado (aprobado, rechazado, etc.), como explica la documentación.
5. Al terminar, Mercado Pago te regresa a la página: en unos segundos o con el botón **Volver al sitio**. La página muestra el pedido confirmado, el rechazo o el pago pendiente.

Documentación: [Realizar compras de prueba](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro/integration-test/test-purchases).

**Para la exposición:** haz una compra de prueba completa el día anterior y otra antes de presentar, ya con la sesión del comprador de prueba iniciada en la ventana de incógnito. Si no hay internet, el pago en efectivo sigue funcionando.

## Pruebas

`npm test` (o `node --test tests/carrito.test.js tests/mercadopago.test.js tests/api.test.js tests/transferencia.test.js`).

Las pruebas simulan la respuesta de Mercado Pago. La conexión real se comprueba con la compra de prueba de arriba.
