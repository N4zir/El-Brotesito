# Documentación técnica — El Brotesito

Este documento explica el funcionamiento del código del sitio web de **Vivero y Jardinería El Brotesito**. Está dirigido a personas técnicas que necesiten entender, mantener o modificar la aplicación.

---

## 1. Descripción general

El proyecto es una **aplicación web estática de una sola página (SPA)**, sin framework, sin proceso de compilación y sin backend. Todo el código se ejecuta en el navegador del cliente.

Su objetivo es resolver tres necesidades del negocio:

1. Mostrar el catálogo básico con precios.
2. Calcular automáticamente el total del pedido (incluyendo extras y descuentos).
3. Generar un resumen listo para cobrar en mostrador o enviar por WhatsApp.

### Dependencias externas

| Recurso | Uso | Ubicación |
| --- | --- | --- |
| Google Fonts | Tipografías `Cormorant Garamond` e `Inter` | `<link>` en `index.html` |
| Pexels | Fotografías de los productos | URLs en el array `P` de `script.js` |

No hay dependencias de npm, paquetes ni servidor: basta con abrir `index.html` en un navegador.

---

## 2. Estructura de archivos

| Archivo | Rol |
| --- | --- |
| `index.html` | Estructura semántica del documento, ilustración SVG y contenedores que consume el JS. |
| `styles.css` | Sistema visual completo: variables, layout, componentes y media queries. |
| `script.js` | Estado del catálogo/carrito, renderizado, cálculos, validación y exportación del pedido. |
| `Documento_Proyecto_El_Brotesito.docx` | Documento de proyecto (contexto de negocio). |
| `Organización Urgente de Empresa.txt` | Reunión de requerimientos y reglas de negocio. |
| `DOCUMENTACION.md` | Este archivo. |
| `.gitignore` | Excluye del repositorio los documentos de trabajo locales (`*.docx`, `*.txt`). |

> Los dos documentos de contexto de negocio (`Documento_Proyecto_El_Brotesito.docx` y `Organización Urgente de Empresa.txt`) permanecen en la carpeta local pero **no se versionan**: están declarados en `.gitignore`. El repositorio remoto contiene únicamente el código de la web y esta documentación.

---

## 3. `index.html`

El documento usa `lang="es"`, `charset utf-8` y `viewport` con `viewport-fit=cover` para respetar los *safe-area insets* en dispositivos móviles.

### 3.1. Navegación fija

```html
<nav class="dots"><a href="#inicio">00</a><a href="#pedido">01</a></nav>
```

Dos anclas numéricas fijas en la esquina superior derecha que saltan a `#inicio` y `#pedido`. Se ocultan en pantallas menores a 900 px.

### 3.2. Portada (`header.hero`)

- Contiene un **SVG inline** (`viewBox="0 0 1440 800"`, `preserveAspectRatio="xMidYMax slice"`) que se estira de fondo.
- En `<defs>` se definen:
  - Gradientes lineales `#sk` (cielo) y `#hl` (césped).
  - Gradiente radial `#sn` (sol).
  - Filtro `#bl` con `feGaussianBlur` para las nubes.
  - Cuatro símbolos reutilizables `<g id="p1">` … `<g id="p4">` que representan plantas en maceta.
- El cuerpo del SVG compone la escena: cielo, sol, nubes difuminadas, una fila de arbustos, un invernadero con líneas de structura (`.stroke`), una mesa y las plantas instanciadas mediante `<use href="#pN">` con `transform="translate(...) scale(...)"`.
- El contenido textual (`.brand`, `.eyebrow`, `h1`, `.scroll`) se superpone al SVG mediante `z-index`.

### 3.3. Sección de pedido (`section#pedido`)

Es el contenedor de la aplicación. Los IDs importantes son los que `script.js` consulta:

| ID | Tipo | Consumido por |
| --- | --- | --- |
| `#tabs` | `div` | `tabs()` — pestañas de categorías |
| `#grid` | `div` | `grid()` — tarjetas de productos |
| `#lines` | `div` | `render()` — líneas del carrito |
| `#totals` | `div` | `render()` — subtotal, descuento y total |
| `#nom` | `input` | `text()` y `ok()` — nombre del cliente |
| `#tel` | `input` | `text()` y `ok()` — teléfono/WhatsApp |
| `#obs` | `textarea` | `text()` — observaciones |
| `#err` | `div` | `ok()` y handlers — mensajes de error/éxito |
| `#wa` | `button` | Enviar pedido por WhatsApp |
| `#cp` | `button` | Copiar resumen al portapapeles |
| `#clr` | `button` | Vaciar carrito |

El `<script src="script.js">` se carga al final del `<body>`, por lo que el DOM ya existe cuando se ejecuta.

---

## 4. `styles.css`

### 4.1. Sistema de diseño

`:root` define la paleta y ajustes globales:

- `--bg`, `--bg2`, `--card`, `--line`: fondos y bordes oscuros azulados.
- `--tx`, `--mu`: texto principal y texto atenuado.
- `--gold`, `--g`: dorado (acentos) y verde (descuento).
- `color-scheme: dark` y `padding-*: env(safe-area-inset-*)` para móviles con *notch*.

`*{box-sizing:border-box}` y `html{scroll-behavior:smooth}` completan la base.

### 4.2. Capas del hero

```css
.hero svg { position:absolute; inset:0; z-index:0 }
.hero:after { ... z-index:1 }   /* degradado que funde el SVG con el fondo */
.hero > *:not(svg) { position:relative; z-index:2 }
```

El degradado `linear-gradient(180deg, rgba(14,29,36,.35), transparent 40%, var(--bg) 98%)` oscurece la parte superior y funde la ilustración con el color de fondo al llegar a la sección siguiente.

### 4.3. Layout de la aplicación

- `.app`: `grid-template-columns: 1fr 360px` → catálogo a la izquierda, panel a la derecha.
- `.grid`: `repeat(auto-fill, minmax(190px, 1fr))` → tarjetas fluidas.
- `.card`: contenedor flex vertical; `:hover` eleva la tarjeta 3 px y cambia el borde a dorado.
- `.em`: mantiene `aspect-ratio: 4/3` para la imagen; `.foto` usa `object-fit: cover`.
- `.panel`: `position: sticky; top: 12px` → permanece visible al hacer scroll por el catálogo.
- `.q`: botones cuadrados de 24 px para `−`/`+`.
- `.tot.big`: total destacado con tipografía serif; `.dsc` colorea el descuento en verde.

### 4.4. Responsive

```css
@media (max-width: 900px) {
  .app { grid-template-columns: 1fr }
  .panel { position: static }
  .dots { display: none }
  .num { font-size: 100px }
}
```

En móvil el panel pasa debajo del catálogo, se desactiva el `sticky` y se ocultan las anclas fijas.

---

## 5. `script.js`

Es el núcleo funcional. Todo el estado vive en dos variables globales y no se persiste entre recargas.

### 5.1. Datos del catálogo

```js
const M = {
  "0":  ["Sin maceta", 0],
  "ps": ["Plástico chica", 6],
  "pm": ["Plástico mediana", 12],
  "bs": ["Barro chica", 10],
  "bm": ["Barro mediana", 18]
};
```

`M` es el mapa de opciones de maceta. La clave es el `value` del `<select>` y el valor es un par `[etiqueta, precio_extra]`. La clave `"0"` representa "sin maceta" y no suma nada.

```js
const P = [ {id:1, n:"Poto", c:"Plantas", p:25, e:"🌿", img:"https://..."}, ... ];
```

`P` contiene los 15 productos. Campos:

| Campo | Significado |
| --- | --- |
| `id` | Identificador numérico usado en `data-a` y en el carrito. |
| `n` | Nombre visible. |
| `c` | Categoría (`Plantas`, `Macetas`, `Tierra`, `Abonos`). |
| `p` | Precio base en bolivianos. |
| `e` | Emoji de respaldo si la foto falla. |
| `img` | URL de la fotografía. |

> **Para cambiar precios:** editar `p` en `P` o los valores numéricos de `M`. No hay panel de administración ni base de datos.

### 5.2. Estado y utilidades

```js
const $ = s => document.querySelector(s);
const cats = ["Todo","Plantas","Macetas","Tierra","Abonos"];
let cat = "Todo", cart = [];
const bs = v => "Bs " + v.toFixed(2);
```

- `$`: atajo de `document.querySelector`.
- `cats`: lista de pestañas.
- `cat`: categoría activa (mutable).
- `cart`: array de líneas `{id, m, q}` (mutable), donde `m` es la clave de maceta y `q` la cantidad.
- `bs`: formatea un número como `Bs 25.00`.

### 5.3. Funciones de renderizado

#### `tabs()`

Genera los botones de categoría con `innerHTML` y `data-c`. Marca con la clase `on` la categoría activa:

```js
`<button class="tab ${c==cat?'on':''}" data-c="${c}">${c}</button>`
```

#### `grid()`

Filtra `P` según `cat` y genera las tarjetas. Detalles relevantes:

- `P.filter(x => cat == "Todo" || x.c == cat)`: filtro por categoría.
- `<img ... loading="lazy" decoding="async" onerror="this.outerHTML='${x.e}'">`: carga diferida y sustitución por emoji si la imagen falla.
- El `<select id="m${x.id}">` solo se genera para `x.c == "Plantas"`; sus opciones se construyen con `Object.entries(M)` y muestran el extra (`+6`, `+12`, …) cuando existe.
- Cada tarjeta termina en `<button class="btn" data-a="${x.id}">Agregar</button>`.

#### `render()`

Llama a `calc()` y pinta dos zonas:

- `#lines`: por cada línea muestra emoji, nombre, maceta (si `m != "0"`), botones `−`/`+` con `data-d`/`data-u`, cantidad y subtotal de línea. Si el carrito está vacío, muestra el mensaje `.empty`.
- `#totals`: tres filas (Subtotal, Descuento, Total) más un aviso `Faltan N planta(s) para el 10% de descuento` cuando `0 < pl < 4`.

### 5.4. Cálculo: `calc()`

```js
function calc() {
  let sub = 0, pl = 0, plSub = 0;
  const L = cart.map(l => {
    const x = P.find(p => p.id == l.id);
    const t = (x.p + M[l.m][1]) * l.q;
    sub += t;
    if (x.c == "Plantas") { pl += l.q; plSub += x.p * l.q; }
    return { ...l, x, t };
  });
  const d = pl >= 4 ? plSub * .1 : 0;
  return { L, sub, pl, d, tot: sub - d };
}
```

- `L`: copia del carrito enriquecida con el producto (`x`) y el total de línea (`t`).
- `sub`: suma de `(precio base + extra de maceta) × cantidad` de todas las líneas.
- `pl`: cantidad total de **plantas** (no de todos los productos).
- `plSub`: subtotal de plantas **sin contar el extra de maceta**; la base del descuento.
- `d`: descuento del 10 % sobre `plSub` solo si `pl >= 4`.
- `tot`: `sub - d`.

**Reglas de negocio implementadas**

| Regla | Implementación |
| --- | --- |
| Precio base por producto | `x.p` en `P` |
| Extra por maceta | `M[l.m][1]`, sumado al precio base de la planta |
| Tierra y abonos | Se agregan como productos normales; no se declaran como "extras" del carrito |
| Descuento por volumen | 10 % sobre el subtotal de plantas si hay **4 o más plantas** |
| Transparencia | El descuento se muestra como línea propia y aparece en el resumen |

### 5.5. Resumen y validación

#### `text()`

Construye el mensaje del pedido con plantilla literal:

```
🌱 *El Brotesito* – Pedido
Cliente: …
Tel: …

• 2 x Poto (Barro mediana) – Bs 86.00
…

Subtotal: Bs …
Descuento 10%: −Bs …
*TOTAL: Bs …*
Obs.: …
```

- Incluye la maceta entre paréntesis solo si `m != "0"`.
- Añade observaciones únicamente si el campo no está vacío.
- Usa `bs()` para todos los importes.

#### `ok()`

Validación en cadena (corta en el primer error):

1. El carrito debe tener al menos un producto.
2. `#nom` no puede estar vacío (` trim()`).
3. `#tel` debe tener entre 7 y 15 dígitos: se limpia con `.replace(/[\s+-]/g,"")` y se prueba con `/^\d{7,15}$/`.

Escribe el mensaje en `#err` y devuelve `true` solo si todo está correcto.

### 5.6. Eventos

#### Delegación en `document`

Un único listener de `click` inspecciona `e.target.dataset`:

| Atributo | Acción |
| --- | --- |
| `data-c` | Cambia `cat`, vuelve a dibujar `tabs()` y `grid()`. |
| `data-a` | Lee el producto, toma el `<select id="m…">` (o `"0"`), y si ya existe esa combinación incrementa `q`; si no, hace `cart.push({id, m, q:1})`. Luego `render()`. |
| `data-u` | `cart[i].q++` y `render()`. |
| `data-d` | `cart[i].q--`; si queda por debajo de 1, `cart.splice(i,1)`. Luego `render()`. |

> Nota: las tarjetas y botones se regeneran con `innerHTML`, por eso se usa **event delegation** en `document` en lugar de listeners por elemento.

#### Botones del panel

```js
$("#clr").onclick = () => { cart = []; render(); };
```

```js
$("#wa").onclick = () => {
  if (!ok()) return;
  const n = $("#tel").value.replace(/\D/g, "");
  window.open("https://wa.me/" + (n.length > 8 ? n : "") + "?text=" + encodeURIComponent(text()), "_blank");
};
```

- Si el teléfono tiene más de 8 dígitos se usa tal cual (ya incluiría código de país); si no, se omite el número en la URL y queda solo el texto.
- `encodeURIComponent` codifica el resumen para la query string.

```js
$("#cp").onclick = async () => {
  if (!ok()) return;
  try {
    await navigator.clipboard.writeText(text());
    $("#err").textContent = "✔ Resumen copiado";
  } catch (x) {
    $("#err").textContent = "No se pudo copiar";
  }
};
```

Usa la Clipboard API (requiere contexto seguro, p. ej. `https` o `localhost`).

#### Arranque

```js
tabs(); grid(); render();
```

Dibuja la interfaz inicial al cargar el script.

---

## 6. Flujo de ejecución

```
Carga de index.html
   │
   ├─ styles.css → aplica tema y layout
   │
   └─ script.js
         ├─ define M, P, cat, cart
         └─ tabs() → grid() → render() (carrito vacío)
                              │
        click en categoría ────┤→ tabs() + grid()
        click en "Agregar" ────┤→ muta cart → render() → calc()
        click en + / − ─────────┤→ muta cart → render() → calc()
        click en "Vaciar" ──────┤→ cart = [] → render()
                              │
        click en WhatsApp / Copiar
                              ├─ ok() (valida)
                              └─ text() → wa.me  o  clipboard
```

---

## 7. Cómo modificar el proyecto (guía práctica)

Esta sección está pensada para el escenario de **modificar el código bajo prueba y tener que revertirlo o añadir una función nueva**. La idea es que cada cambio sea pequeño, localizable y reversible.

### 7.1. Reglas de oro antes de tocar nada

1. **Asegura un punto de restauración antes de editar.** El proyecto está versionado en Git (compruésalo con `git status`), así que basta con no mezclar cambios en un mismo commit. Si trabajas sobre una copia sin la carpeta `.git`, haz un respaldo manual del archivo.
2. **Cambia una sola cosa a la vez** y recarga el navegador (`Ctrl+F5` para evitar caché) antes de pasar a la siguiente.
3. **Respeta la sintaxis compacta del proyecto:** todo en minúsculas, comillas dobles, `const`/`let`, plantillas literales y `innerHTML`. No mezcles estilos nuevos sin necesidad.
4. **Después de cada cambio, ejecuta la checklist de la sección 7.5.**
5. Si la prueba es "revertir", **no reescribas el archivo a memoria**: restaura desde la copia o desde Git.

### 7.2. Cómo revertir un cambio

#### Opción A — sin Git (si trabajas sobre una copia fuera del repositorio)

En PowerShell, desde la carpeta del proyecto:

```powershell
# 1) Antes de modificar: crear respaldo
Copy-Item script.js script.js.bak

# 2) Hacer las modificaciones necesarias...

# 3) Revertir: sobrescribir con el respaldo y borrar el .bak
Copy-Item script.js.bak script.js -Force
Remove-Item script.js.bak
```

Si quieres comparar antes de revertir:

```powershell
Compare-Object (Get-Content script.js.bak) (Get-Content script.js)
```

Haz lo mismo con `index.html` o `styles.css` según el archivo tocado. **Punto clave:** guarda el respaldo *antes* del primer cambio, no después.

#### Opción B — con Git (opción recomendada y estado actual del proyecto)

El repositorio remoto es `https://github.com/N4zir/El-Brotesito`. Flujo de trabajo habitual:

```powershell
git status
git add index.html styles.css script.js DOCUMENTACION.md
git commit -m "Describe el cambio"
```

Para volver al último estado publicado:

```powershell
git status                 # qué archivos cambiaron
git diff                   # qué líneas cambiaron exactamente
git restore script.js      # revertir un archivo (Git moderno)
# o, en versiones antiguas: git checkout -- script.js
```

Ventaja: `git diff` muestra el cambio exacto y `git restore` vuelve al estado base sin depender de copias manuales.

#### Opción C — revertir solo una línea

Si el cambio fue puntual (un precio, un número, una etiqueta), es más rápido y seguro usar `edit` sobre el texto exacto que restaurar todo el archivo.

---

### 7.3. Recetas de modificación

#### Receta 1 — Cambiar el precio de un producto

**Dónde:** array `P` en `script.js`, campo `p`.

```js
// Antes
{id:1, n:"Poto", c:"Plantas", p:25, e:"🌿", img:"..."},
// Después
{id:1, n:"Poto", c:"Plantas", p:28, e:"🌿", img:"..."},
```

Afecta a `calc()` (subtotal, descuento y total), a `grid()` (precio mostrado) y a `text()` (resumen) automáticamente. **No hace falta tocar ninguna otra función.**

#### Receta 2 — Cambiar el extra de una maceta

**Dónde:** mapa `M` en `script.js`.

```js
const M={"0":["Sin maceta",0],"ps":["Plástico chica",6], ...};
//                                              ↑ cambiar este número
```

Afecta a `grid()` (texto `+6`), a `calc()` (`(x.p + M[l.m][1]) * l.q`) y a `render()` (`(+6)`). Si cambias la **etiqueta** (el texto), recuerda que aparece en tres sitios: el `<option>`, el `<small>` del carrito y el resumen de `text()`.

#### Receta 3 — Agregar un producto

**Dónde:** agregar un objeto al final del array `P`.

```js
{id:16, n:"Orquídea", c:"Plantas", p:45, e:"🌸",
 img:"https://images.pexels.com/photos/XXXX/photos-XXXX.jpeg?auto=compress&cs=tinysrgb&w=600"},
```

Checklist implícito:

- `id` debe ser **único** (si se repite, `P.find()` devolverá el primero y el carrito mezclará productos).
- `c` debe coincidir **exactamente** con alguno de `cats` (es sensible a mayúsculas).
- Si `c === "Plantas"`, `grid()` le agregará automáticamente el `<select id="m16">`.
- La imagen debe ser una URL válida; si falla, `onerror` sustituye por `e`.

#### Receta 4 — Agregar una categoría

**Dónde:** array `cats` en `script.js` **y** un producto con esa misma `c`.

```js
const $=s=>document.querySelector(s),cats=["Todo","Plantas","Macetas","Tierra","Abonos","Herramientas"];
```

```js
{id:17, n:"Regadera", c:"Herramientas", p:35, e:"🚿", img:"..."},
```

`tabs()` pinta la pestaña nueva y `grid()` la filtra sin cambios adicionales porque usa `cat == "Todo" || x.c == cat`. Si agregas la categoría pero ningún producto, la pestaña aparecerá vacía.

#### Receta 5 — Cambiar el descuento (porcentaje o umbral)

**Dónde:** `calc()`, pero **también hay textos fijos que hay que sincronizar**.

```js
const d = pl >= 4 ? plSub * .1 : 0;   // umbral 4, porcentaje 10%
```

Si lo cambias a, por ejemplo, 3 plantas y 15 %:

```js
const d = pl >= 3 ? plSub * .15 : 0;
```

Ahora actualiza los textos que lo mencionan:

| Archivo / función | Texto a cambiar |
| --- | --- |
| `render()` | `Descuento 10% (${r.pl} plantas)` → `Descuento 15% …` |
| `render()` | `Faltan ${4-r.pl} planta(s) …` → `${3-r.pl} …` |
| `text()` | `Descuento 10%: −${bs(r.d)}` → `Descuento 15%: …` |

> **Error típico:** cambiar solo `calc()` y dejar los rótulos diciendo "10 %". El total sería correcto pero el resumen mentiría.

#### Receta 6 — Añadir una función nueva (el caso más probable en la prueba)

Ejemplo: **cargo fijo por envío a domicilio**. Sigue siempre este patrón de 4 pasos para que nada quede a medias:

**Paso 1 — Estado / entrada de datos.** Agregar el dato donde viva. Para un cargo fijo basta una constante; para algo elegido por el usuario, agregar un `<select>` o `<input>` en `index.html` con un ID nuevo (p. ej. `#envio`) y leerlo con `$("#envio").value`.

**Paso 2 — Cálculo.** Extender `calc()` para que devuelva el dato nuevo:

```js
function calc(){
  let sub=0,pl=0,plSub=0;
  const L=cart.map(l=>{ /* ...sin cambios... */ });
  const d=pl>=4?plSub*.1:0;
  const envio=$("#envio")?.value==="si"?15:0;   // nuevo
  return {L,sub,pl,d,envio,tot:sub-d+envio};     // nuevo
}
```

**Paso 3 — Visualización.** Agregar la fila en `render()`:

```js
$("#totals").innerHTML = `... <div class="tot"><span>Envío</span><span>${bs(r.envio)}</span></div> ...`;
```

**Paso 4 — Resumen.** Agregar la línea en `text()`:

```js
`\nEnvío: ${bs(r.envio)}` + `\n*TOTAL: ${bs(r.tot)}*`
```

**Paso 5 — Validación (si aplica).** Si el dato es obligatorio, añadir una rama en `ok()` antes del `return !m`.

**Paso 6 — Estilos (si agregaste HTML).** Un `select` nuevo ya hereda la regla `select,input,textarea{...}`; solo añade CSS si necesitas algo especial.

**Regla general:** *todo dato nuevo debe aparecer en las 4 capas* → **entrada → `calc()` → `render()` → `text()`**. Si falta una, la prueba fallará aunque el total esté bien.

#### Receta 7 — Agregar un botón nuevo

Tres archivos, en este orden:

1. `index.html`: `<button class="btn o" id="nuevo">Etiqueta</button>` dentro de `.acts`.
2. `script.js`: `$("#nuevo").onclick = () => { if(!ok()) return; /* acción */ };`
3. `styles.css`: solo si quieres un estilo distinto (`.btn.o` ya existe para botones secundarios).

Si el botón va dentro del catálogo y se regenera con `innerHTML`, **no** uses `.onclick` directo: añade un `data-x` y una rama en el listener delegado de `document`.

#### Receta 8 — Cambiar la validación del teléfono

**Dónde:** `ok()`, línea con la regex.

```js
else if(!/^\d{7,15}$/.test($("#tel").value.replace(/[\s+-]/g,""))) m="Teléfono inválido (7 a 15 dígitos).";
```

Si cambias los límites, actualiza también el mensaje de error y, si aplica, la condición `n.length > 8` en el handler de `#wa`.

#### Receta 9 — Cambiar el descuento por "tierra extra"

El proyecto trata la tierra como un **producto normal** (`c:"Tierra"`), no como un extra del carrito. Para convertirla en extra real habría que:

1. Agregar una clave a `M` (o un mapa nuevo) con su precio.
2. Modificar `grid()` para mostrarla también en las tarjetas de plantas.
3. Modificar `calc()` para sumarla fuera del `sub` de `P`.
4. Modificar `text()` y `render()` para mostrarla.

No lo hagas salvo que la prueba lo pida explícitamente: rompe el modelo simple actual.

#### Receta 10 — Modificar el hero (SVG)

Los cambios visuales se hacen directamente en los atributos del SVG de `index.html`:

- Colores → atributos `stop-color` / `fill` en `<defs>` y en las formas.
- Posición de plantas → `x`/`y` en `<use href="#p1" ...>` o el `transform`.
- Tamaño → `scale(...)` en el `transform`.

No requiere tocar CSS salvo que quieras cambiar el degradado de `.hero:after`.

---

### 7.4. Tabla rápida de localización

| Tarea | Archivo | Símbolo / bloque |
| --- | --- | --- |
| Cambiar un precio base | `script.js` | `p` en `P` |
| Cambiar extra de maceta | `script.js` | valores de `M` |
| Agregar producto | `script.js` | array `P` (`id` único) |
| Agregar categoría | `script.js` | `cats` + producto con la misma `c` |
| Cambiar porcentaje / umbral de descuento | `script.js` | `calc()` **y** rótulos en `render()`/`text()` |
| Cambiar moneda o decimales | `script.js` | `bs()` |
| Cambiar validación | `script.js` | `ok()` |
| Cambiar mensaje de WhatsApp | `script.js` | `text()` y handler `#wa` |
| Agregar botón | `index.html` + `script.js` | `.acts` + `.onclick` |
| Cambiar textos / títulos | `index.html` | `h1`, `h2`, `.sub`, `.brand` |
| Cambiar colores / tipografías | `styles.css` | `:root`, reglas de fuente |
| Cambiar layout responsive | `styles.css` | `@media(max-width:900px)` |

### 7.5. Checklist después de cada cambio

- [ ] Recargué con `Ctrl+F5` (sin caché).
- [ ] No hay errores en la consola del navegador (`F12` → pestaña *Console*).
- [ ] Las pestañas siguen filtrando bien (incluida la nueva, si agregué una).
- [ ] Agregué un producto y el total cambió en la cantidad esperada.
- [ ] El `<select>` de maceta aparece solo en plantas y modifica el precio.
- [ ] El descuento salta exactamente en el umbral correcto y el rótulo coincide con el porcentaje real.
- [ ] `−` hasta 1 elimina la línea y `Vaciar pedido` deja el estado vacío.
- [ ] Los tres botones (`WhatsApp`, `Copiar`, `Vaciar`) responden y validan.
- [ ] El resumen copiado/enviado contiene el dato nuevo (si añadí una función).
- [ ] En móvil (< 900 px) el panel queda debajo y no se desborda.
- [ ] Guardé el respaldo o hice `git diff` antes de seguir.

### 7.6. Errores comunes fáciles de cometer

| Error | Síntoma | Solución |
| --- | --- | --- |
| `id` duplicado en `P` | El carrito mezcla dos productos distintos | Usar ids consecutivos y únicos |
| `c` con distinta capitalización | El producto nunca aparece en su pestaña | Copiar la cadena exacta de `cats` |
| Olvidar actualizar "10%" en los textos | Total correcto, resumen incorrecto | Sincronizar `calc()`, `render()` y `text()` |
| Poner `.onclick` a un elemento regenerado | El botón deja de responder tras filtrar | Usar `data-*` + event delegation |
| comparar con `===` donde antes era `==` | Cambio de comportamiento sutil | Mantener el estilo original (`==`) |
| `toFixed(2)` aplicado a una cadena | `NaN` en pantalla | Asegurar que el valor sea número |
| Probar `navigator.clipboard` abriendo el `file://` directo | "No se pudo copiar" | Servir por `localhost` o `https` |
| Restaurar después de haber sobrescrito el `.bak` | No hay vuelta atrás | Crear el respaldo **antes** del primer cambio |

---

## 8. Limitaciones técnicas conocidas

- **Sin persistencia:** `cart`, `cat` y los campos se pierden al recargar la página.
- **Sin inventario:** no se controla stock, deliberadamente fuera del alcance.
- **Sin backend ni base de datos:** los pedidos no se guardan en servidor; solo se generan como texto.
- **Imágenes externas:** si Pexels cambia o no hay internet, se usa el emoji de respaldo (`onerror`).
- **Clipboard API:** `navigator.clipboard` puede fallar en contextos no seguros; se maneja con `try/catch`.
- **Número de WhatsApp:** el enlace solo incluye el número si tiene más de 8 dígitos; en caso contrario se envía únicamente el texto.
- **Cálculo en cliente:** el descuento se calcula en el navegador; para un control contable real habría que validarlo también en servidor.
