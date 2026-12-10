# Panadería La Espiga: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página de demostración de una panadería tradicional, con catálogo, carrito funcional con límites de cantidad y pago simulado (recoger en sucursal o envío a domicilio).

**Architecture:** Archivos estáticos sueltos, sin frameworks. La lógica del carrito va en funciones puras (`js/carrito.js`) que se prueban con Node. La interfaz (`js/app.js`) solo dibuja y llama a esa lógica. El estado se guarda en `localStorage`.

**Tech Stack:** HTML, CSS, JavaScript simple, ilustraciones SVG y `node --test` para las pruebas.

**Spec:** `docs/diseno.md`

## Global Constraints
- Sin stickers, emojis ni clipart decorativo.
- Colores: crema #FBF3E4, café #5A3420, terracota #C0622F, mostaza #DFA23F.
- Fuentes: Fraunces (títulos) y Nunito (texto), con respaldo en las del sistema.
- Sin lema, sin año de fundación y sin direcciones de sucursal.
- Límite de 5 por pastel y de 20 por pieza de pan. Envío a domicilio de $50 y recoger gratis.
- Todo el texto visible en español.
- Se abre con doble clic en `index.html` (sin servidor y sin `type="module"`).

## Review Focus
1. Bajar una cantidad a 0: el producto se quita del carrito.
2. Pasar del límite (al agregar o al escribir la cantidad): se ajusta al máximo y aparece un aviso.
3. `localStorage` dañado o bloqueado: el carrito empieza vacío y no se rompe.
4. Intentar pagar con el carrito vacío: el botón queda deshabilitado.
5. Recoger con una fecha pasada o con datos de domicilio incompletos: no deja confirmar y marca el campo.

---

### Task 1: Datos y lógica del carrito

**Files:** Create `js/productos.js`, `js/carrito.js` y `tests/carrito.test.js`.

**Interfaces (Produces):**
- `PRODUCTOS`: arreglo de `{id, nombre, tipo:'pastel'|'pan', descripcion, img, precio?, tamanos?:{chico,mediano,grande}}`. Lleva 6 pasteles y 8 piezas de pan, según el spec.
- `LIMITES = {pastel:5, pan:20}` y `COSTO_ENVIO = 50`.
- `agregar(estado, producto, tamano|null, cant=1) -> {estado, aviso|null}`, con `clave = id + '-' + (tamano||'unico')`.
- `cambiarCantidad(estado, clave, n) -> {estado, aviso|null}`: si `n` es 0 o menos, quita el producto; si pasa del límite, lo ajusta y avisa.
- `quitar(estado, clave) -> estado`
- `subtotal(estado)`, `total(estado, entrega:'recoger'|'domicilio')` y `piezas(estado)`
- `cargar(storage) -> estado`: si falla, devuelve `{items:[]}`. `guardar(storage, estado)` no lanza errores.
- Exportación doble: `module.exports` en Node y `window.Carrito` / `window.PRODUCTOS` en el navegador.

- [ ] Escribir las pruebas: agregar dos veces suma la cantidad; un mismo pastel en tamaños distintos ocupa dos renglones; 6 pasteles se ajustan a 5 con aviso; 25 conchas se ajustan a 20; cambiar a 0 lo quita; `total` con domicilio = subtotal + 50; `cargar` con JSON inválido o con un storage que lanza error devuelve el carrito vacío.
- [ ] Correr `node --test tests/` y confirmar que FALLA.
- [ ] Implementar.
- [ ] Correr `node --test tests/` y confirmar que PASA.
- [ ] Hacer commit.

### Task 2: Ilustraciones

**Files:** Create `img/<id>.svg`, uno por producto (14 en total).
- [ ] Dibujar cada ilustración en trazo de línea café (#5A3420), con relleno crema o mostaza suave y `viewBox` de 0 0 200 160. Sin contornos gruesos tipo sticker.
- [ ] Verificar que hay 14 archivos y que sus nombres coinciden con los `img` de `PRODUCTOS`.
- [ ] Hacer commit.

### Task 3: Página, estilos y catálogo

**Files:** Create `index.html`, `css/estilos.css` y `js/app.js`.
- [ ] Armar las secciones: encabezado (logo de texto y botón de carrito con contador), portada de bienvenida, filtros (Todo / Pasteles / Pan dulce), cuadrícula del catálogo, "Cómo pedir" en 3 pasos, sucursales (Centro, Las Flores y Del Valle, solo con horario) y pie.
- [ ] En cada tarjeta: ilustración, nombre, descripción, precio (o selector de tamaño en los pasteles), selector de cantidad y botón "Agregar".
- [ ] Diseño adaptable a celular (desde 360px).
- [ ] Hacer commit.

### Task 4: Carrito en pantalla

**Files:** Modify `js/app.js`, `css/estilos.css` e `index.html`.
- [ ] Panel lateral derecho con renglones (botones −/+, campo numérico y "Quitar"), subtotal y botón "Continuar al pago" (deshabilitado si el carrito está vacío).
- [ ] Mensaje temporal para los avisos de límite y para "Agregado al carrito".
- [ ] Guardar en `localStorage` con cada cambio y cargar al abrir la página.
- [ ] Hacer commit.

### Task 5: Pago simulado

**Files:** Modify `js/app.js`, `css/estilos.css` e `index.html`.
- [ ] Ventana en dos pasos. **Paso 1:** elegir "Recoger en sucursal" (sucursal, fecha desde hoy y hora entre 8:00 y 20:00) o "Envío a domicilio" (nombre, teléfono de 10 dígitos, calle y número, colonia y referencias opcionales). El total se recalcula según la opción.
- [ ] Validar antes de seguir y marcar los campos con error.
- [ ] **Paso 2:** confirmación con número de pedido `LE-` más 6 dígitos al azar, resumen y forma de entrega. Al terminar, vaciar el carrito.
- [ ] Hacer commit.

### Task 6: Verificación
- [ ] Correr `node --test tests/` y confirmar que pasa.
- [ ] Tomar capturas en escritorio y en celular con el navegador sin interfaz, si está instalado, y revisarlas.
- [ ] Recorrer a mano los 5 puntos de Review Focus.
