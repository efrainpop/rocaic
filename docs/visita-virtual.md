# Visita virtual ROCA — cómo se adaptó

Referencia pedida por Efrain: la visita virtual 360 del Museo de
Altamira (Ministerio de Cultura de España). Se aplicó el método de
**ai-website-cloner-template** (Map → Observe → Build → Compare)
solo a la **estructura**. No se copiaron imágenes, textos ni marca
del museo; todo el diseño, logo, colores y textos son de ROCA
Inmobiliaria & Constructora, Popayán, Cauca, Colombia.

## Cómo funciona la de Altamira (estructura)

Según la información pública del Ministerio de Cultura, las
visitas virtuales de los museos estatales usan tecnología Second
Canvas: panoramas 360° de cada sala (1.623 panorámicas entre los
16 museos), visita libre arrastrando la vista, súper-zoom para ver
detalle, puntos de interés que abren información (videos, audios)
y un tour de bienvenida guiado. Cada panorama se arma combinando
decenas de fotos en alta resolución tomadas con un sistema
robotizado.

Lo que se tomó como idea para ROCA:

- **Visor 360 arrastrable** a pantalla completa.
- **Puntos de navegación** entre espacios (en ROCA van sobre las
  puertas: sala → cocina → habitación).
- **Miniaturas/mapa de espacios** para saltar directo.
- **Zoom** básico y botón de pantalla completa.

Lo que no se copió: fotos, textos, marca, ni el súper-zoom de
ultra alta resolución (eso exige equipo profesional).

## Cómo quedó en ROCA

Sección «Visita virtual» en el portal, con visor propio en
JavaScript (`visita-virtual.js`), sin librerías ni CDN:

- Acepta **fotos 360 equirectangulares (2:1)**: vuelta completa
  sin fin, arrastrando con dedo o mouse.
- Acepta **fotos panorámicas normales**: arrastre de lado a lado
  con tope en los bordes.
- Zoom con botones, rueda del mouse o dos dedos; pantalla
  completa; teclado (flechas y +/−); giro suave de invitación que
  se detiene al tocar; respeta `prefers-reduced-motion`.
- Espacios y puntos editables en una sola lista
  (`VISITA_VIRTUAL_ROCA`) con instrucciones en español.

## Demo actual (ejemplo)

Tres espacios con fotos reales de interiores de **Pexels**
(licencia Pexels: uso comercial libre, sin atribución obligatoria;
se registran por transparencia). No son 360, son panorámicas
anchas optimizadas a 2048 px WebP (127–191 KB):

| Espacio | Archivo | Autor | Fuente |
|---|---|---|---|
| Sala | `media/visita/ejemplo-sala.webp` | Curtis Adams | https://www.pexels.com/photo/a-living-room-with-carpet-on-a-wooden-floor-7168071/ |
| Cocina | `media/visita/ejemplo-cocina.webp` | Max Vakhtbovych | https://www.pexels.com/photo/modern-spacious-kitchen-with-light-furniture-6587896/ |
| Habitación | `media/visita/ejemplo-habitacion.webp` | Max Vakhtbovych | https://www.pexels.com/photo/luxury-bedroom-with-queen-bed-and-armchairs-6587906/ |

En la interfaz van marcados «Ejemplo». No son inmuebles de ROCA
ni de Popayán: solo prueban el visor.

## Qué fotos se necesitan para una visita de verdad

**Opción A — 360 equirectangular (la de verdad, como Altamira):**
una foto 2:1 por espacio, desde el centro, que cubre todo:
paredes, techo y piso. Se toma con cámara 360 (Insta360, Ricoh
Theta) en un disparo, o con celular Android en modo «Foto
esférica» girando siguiendo los puntos. Recomendado: 4096×2048
JPG, menos de 1,5 MB por espacio.

**Opción B — fotos panorámicas normales enlazadas:** el modo
«Panorámica» de cualquier celular, barriendo de izquierda a
derecha en cada espacio. No da la vuelta completa ni muestra
techo/piso, pero enlazadas con puntos se siente como recorrer la
casa. Recomendado: máximo 3000 px de ancho, menos de 600 KB.

En ambos casos: una foto por espacio (sala, cocina,
habitaciones, baño, patio), buena luz, puertas abiertas, sin
personas, y decir qué espacio sigue a cuál para poner los puntos
sobre las puertas. Las fotos van en `media/visita/` y se montan
editando la lista de `visita-virtual.js`.
