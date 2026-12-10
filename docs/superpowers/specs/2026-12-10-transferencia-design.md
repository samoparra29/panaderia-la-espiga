# Pago por transferencia o depósito: diseño corto

**Para qué:** que en la exposición se pueda pagar sin Mercado Pago: la página da los datos para depositar y el cliente se los manda a su teléfono por WhatsApp.

**Lo que hace:**
- Paso 2 con tres opciones: Mercado Pago (solo si el servidor tiene el token configurado), Transferencia o depósito, y Efectivo.
- Al confirmar una transferencia: pedido "Pendiente de pago" con banco, titular, CLABE (agrupada de 4 en 4), monto exacto y el número de pedido como referencia.
- Botones "Copiar datos" y "Enviar por WhatsApp" (`https://wa.me/?text=…`, el cliente elige a quién enviarlo; puede ser a sí mismo).
- Datos en `js/config.js`. Por defecto son de ejemplo (CLABE de ceros) y la página muestra "Datos de ejemplo: no deposites a esta cuenta". Para usar una cuenta real, se cambian ahí y se pone `esEjemplo: false`.
- `GET /api/crear-preferencia` responde `{ mercadoPago: true|false }` según si existe `MP_ACCESS_TOKEN`, sin mostrar la clave. La página oculta Mercado Pago si es `false` o si no hay servidor.

**Lo que no hace:** no confirma los depósitos; la panadería los revisa en su banco.

**Formas consideradas:** (1) solo mostrar los datos en pantalla; (2) **mostrar más copiar más WhatsApp (elegida: es lo que pidió la persona)**; (3) mandar un SMS o un correo desde el servidor, que necesita un servicio de pago y cuentas extra.

**Decisiones mías:** datos de ejemplo por defecto (una CLABE inventada pero con apariencia real podría ser de otra persona), y ocultar Mercado Pago mientras no haya token.
