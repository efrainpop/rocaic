# rocaic — Portal web de ROCA Inmobiliaria & Constructora

Página web tipo portal de inmuebles para ROCA en Popayán, Cauca:
buscador Comprar/Arrendar, filtros, tarjetas, fichas con galería,
favoritos y contacto directo por WhatsApp. Incluye además las
secciones de administración de arriendos (10 % + 3 % opcional),
contratos de arrendamiento ($50.000 / $80.000 COP), servicios,
nosotros, zonas y contacto.

- **Repositorio:** `efrainpop/rocaic`
- **URL pública (GitHub Pages):** https://efrainpop.github.io/rocaic/
- **Web principal actual:** https://roca-popayan.netlify.app
- El mismo código sirve en GitHub Pages y en Netlify (rutas
  relativas, sin librerías externas).

## Cómo editar los inmuebles

Todos los inmuebles viven en **`inmuebles.js`**. Cada inmueble es
un bloque `{ ... }` dentro de la lista `INMUEBLES`, con campos:
`id`, `titulo`, `operacion` (`venta`/`arriendo`), `tipo`
(`casa`/`apartamento`/`local`/`lote`), `zona`, `precio` (número
en COP o `null`), `habitaciones`, `banos`, `area` (m²),
`descripcion`, `fotos`, `destacado` y `estado`.

Los 6 inmuebles actuales son **ejemplos** marcados como tal.
Para publicar inmuebles reales:

1. Descarga las fotos desde la carpeta de Google Drive.
2. Guárdalas en **`img/inmuebles/`** con nombres cortos, sin
   espacios ni tildes. Ejemplo: `img/inmuebles/casa-norte-1.jpg`.
3. Copia un bloque de ejemplo en `inmuebles.js`, pégalo en la
   lista y cambia los datos y las rutas de `fotos`
   (la primera foto es la portada de la tarjeta).
4. Borra los bloques de ejemplo cuando ya estén los reales.

Cada ficha se puede compartir con un enlace tipo
`?inmueble=id-del-inmueble`.

## Video corto y galería de fotos (slides)

**Video («Conoce ROCA en video»):** el video vive en
`media/roca-arriendos.mp4` con su portada
`media/roca-arriendos-portada.jpg`. No se descarga hasta que la
persona toca play (`preload="none"`), para no gastar datos.
Para agregar o cambiar un video corto:

1. Graba vertical (9:16), ideal menos de 60 segundos.
2. Comprímelo antes de subirlo: máximo 720×1280 y ojalá menos
   de 3 MB. Con ffmpeg, por ejemplo:
   `ffmpeg -i video.mp4 -vf scale=720:1280 -c:v libx264 -crf 28 -maxrate 520k -bufsize 1040k -c:a aac -b:a 80k -movflags +faststart media/nuevo.mp4`
3. Guarda el MP4 y una portada JPG (máx. 720×1280, menos de
   150 KB) en la carpeta **`media/`**, nombres sin espacios ni
   tildes, y actualiza el bloque `<video>` en `index.html`.
4. El MP4 **no** va en la caché offline del service worker
   (pesa mucho); solo la portada.

**Galería («Galería ROCA»):** carrusel deslizable con flechas,
puntos y avance automático que se pausa al tocar. Las fotos se
editan en un solo lugar: la lista `GALERIA_ROCA` al inicio de
**`media.js`** (instrucciones en español ahí mismo). Guarda las
fotos reales en `media/galeria/`, horizontales, máximo 1600 px
de ancho y menos de 300 KB cada una. Las actuales de casa,
apartamento y lote son **ejemplos** hasta que lleguen las
fotos reales de Drive.

## Visita virtual con fotos

La sección «Visita virtual» deja recorrer un inmueble arrastrando
la foto con el dedo, con puntos para pasar de un espacio a otro,
zoom y pantalla completa. El visor es propio (`visita-virtual.js`,
sin librerías) y acepta dos tipos de foto:

- **360 de verdad:** foto equirectangular (2:1, ej. 4096×2048)
  por espacio. Se toma con cámara 360 o con celular Android en
  modo «Foto esférica». Da la vuelta completa, como las visitas
  de los museos.
- **Panorámica normal:** el modo «Panorámica» de cualquier
  celular. Arrastre de lado a lado; no cubre techo ni piso.

**Paso a paso para Efrain:**

1. En el inmueble, párate en el centro de cada espacio (sala,
   cocina, habitaciones, baño, patio), con buena luz y puertas
   abiertas. Toma una foto por espacio, sin personas.
2. Pásame las fotos (WhatsApp o Google Drive) diciéndome qué
   espacio es cada una y en qué orden se recorre la casa.
3. Yo las optimizo, las guardo en `media/visita/`, las monto en
   la lista `VISITA_VIRTUAL_ROCA` de `visita-virtual.js` con los
   puntos sobre las puertas, verifico y publico.

La demo actual usa fotos de ejemplo de Pexels (licencia libre),
marcadas «Ejemplo»: no son inmuebles de ROCA. Detalle y créditos
en `docs/visita-virtual.md`.

## Estructura

- `index.html` — página completa (buscador, resultados, secciones)
- `styles.css` — estilos con los colores y tipografías de ROCA
- `inmuebles.js` — datos de inmuebles (editable)
- `portal.js` — buscador, filtros, tarjetas, favoritos y fichas
- `media.js` — galería de fotos (slides); lista editable `GALERIA_ROCA`
- `visita-virtual.js` — visor de visita virtual; lista editable `VISITA_VIRTUAL_ROCA`
- `media/visita/` — fotos de la visita virtual (360 o panorámicas)
- `media/` — video corto de ROCA y su portada; fotos en `media/galeria/`
- `site.js` — año del pie, respaldo de la foto de portada y PWA
- `manifest.webmanifest`, `service-worker.js` — app instalable
- `img/icono-192.png`, `img/icono-512.png` — iconos de la app
- `img/` — logo, portada e imágenes; fotos reales en `img/inmuebles/`
- `fonts/`, `icons.svg` — tipografías e íconos propios
- `portafolio.pdf` — portafolio corto descargable
- `netlify.toml` — configuración para cuando se despliegue en Netlify

## Publicación

**GitHub Pages (gratis):** en el repositorio `rocaic`,
Settings → Pages → Source: *Deploy from a branch*, Branch:
`main`, carpeta `/ (root)`. La página queda en
https://efrainpop.github.io/rocaic/ .

**Netlify (después):** conectar este mismo repositorio al sitio
`roca-popayan` de Netlify para que cada cambio se publique
también en https://roca-popayan.netlify.app , conservando el
snippet de Google Analytics ya instalado allí.

## App instalable (PWA)

La página se puede instalar como app en el celular, gratis y sin
Play Store ni App Store. Al abrirla instalada se ve a pantalla
completa, con el logo de ROCA, y funciona sin internet con la
última copia guardada.

**Android (Chrome):** abre https://efrainpop.github.io/rocaic/ ,
toca el botón **«Instalar app»** al final de la página (o el menú
⋮ → *Instalar aplicación*) y confirma.

**iPhone (Safari):** abre la página, toca **Compartir** y luego
**«Añadir a pantalla de inicio»**.

Al publicar cambios importantes de la página, sube la versión de
la caché en `service-worker.js` (constante `CACHE`) para que los
celulares con la app instalada reciban la versión nueva.

## Contacto

- WhatsApp: +57 311 831 4902
- Llamadas: +57 324 632 6167
- Dirección: Cl. 75 Nte. #5-41, Rincón de la Aldea, Popayán, Cauca
- Horario: lunes a viernes 8:00 a. m.–12:00 m. y 2:00–6:00 p. m.;
  sábados 9:00 a. m.–12:00 m.
