# Panadería La Espiga: diseño de la página de demostración

## Para qué es
Es una página de demostración para enseñar cómo se vería y cómo se usaría la tienda en línea de una panadería tradicional de barrio. No tiene base de datos ni servidor. Lo que sí tiene que funcionar de verdad es el carrito y las cantidades.

## Metas
- Que alguien que solo quiere comprar un pastel se sienta en confianza: lenguaje sencillo, precios claros y botones grandes.
- Un catálogo con pasteles (lo principal) y pan dulce tradicional.
- Un carrito funcional: agregar, subir y bajar cantidades, quitar productos, ver subtotal y total.
- Una cantidad máxima por producto (20 piezas, o 5 para pasteles), con un aviso amable si se pasa.
- Un pago simulado con dos formas de entrega:
  - **Recoger en sucursal**: sucursal Centro, fecha y hora. Sin costo.
  - **Envío a domicilio**: nombre, teléfono, dirección, colonia y referencias. Se suma un costo de envío fijo de $50.
- Una confirmación final con un número de pedido inventado. Al confirmar, el carrito se vacía.
- Que el carrito se conserve al recargar la página (se guarda en el navegador).
- Que se vea bien en celular y en computadora.

## Lo que no incluye
- Base de datos, inicio de sesión, pagos reales y envío de correos.

## Lo que la haría fallar aunque funcione
- Stickers, emojis o clipart decorativo.
- Un aspecto elegante o de boutique que intimide.
- Cualquier cosa que parezca una plantilla genérica.

## Formas de construirla que consideramos
1. Una sola página HTML publicada con enlace. Es fácil de compartir, pero cuesta más seguir desarrollándola.
2. **Proyecto en archivos sueltos (la que elegiste)**: `index.html`, `css/estilos.css`, `js/productos.js`, `js/carrito.js`, `img/`. Se abre con doble clic en `index.html` y es cómodo para seguir programándolo.

## Decisiones mías (puedes corregirlas)
- **Nombre:** Panadería La Espiga.
- **Estética:** cálida y casera. Fondo crema (#FBF3E4), café chocolate (#5A3420) para textos, terracota (#C0622F) para botones, mostaza (#DFA23F) para detalles y una textura suave de papel de estraza en algunas secciones. Bordes redondeados moderados y sombras suaves.
- **Tipografía:** Google Fonts. "Fraunces" para títulos, con un toque de letrero de panadería, y "Nunito" para el texto, que es redonda y fácil de leer. Si no hay internet, se usan las fuentes del sistema.
- **Imágenes de producto:** no puedo descargar fotos, así que cada producto lleva una ilustración de trazo sencillo en tonos café y crema, dibujada en SVG, sin colores chillones ni estilo sticker. Cada una vive en `img/` con el nombre del producto para que la cambies por una foto real sin tocar el código.
- **Secciones:** encabezado con logotipo de texto y botón de carrito con contador, portada con un mensaje de bienvenida sencillo, sin lema ni año de fundación (se agregarán después), filtros (Pasteles / Pan dulce / Todo), catálogo, una franja de "Cómo pedir" en 3 pasos, sucursales con horario y pie de página.
- **Catálogo:** 6 pasteles (tres leches, chocolate, zanahoria, imposible, fresas con crema y pastel de elote) y 7 piezas de pan dulce (concha, oreja, cuerno, polvorón, rol de canela, bolillo y cochinito).
- **Pasteles:** se elige el tamaño (chico/mediano/grande, con precio distinto) antes de agregar.
- **Sucursal (ficticia):** solo Centro (Las Flores y Del Valle se retiraron). Solo nombre y horario; sin direcciones por ahora (se agregarán después).
- **Carrito:** panel que se desliza desde la derecha.
- **Pago:** ventana en dos pasos (forma de entrega y datos, y luego confirmación).
- Sin frameworks ni dependencias: HTML, CSS y JavaScript simples.

## Lo que queda a criterio de quien lo construya
- Los textos de las descripciones, las animaciones y los detalles finos de espaciado.
