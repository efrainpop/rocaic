# Referencia estructural y originalidad — Portal ROCA

## Método usado: ai-website-cloner-template

- Repositorio: https://github.com/JCodesMore/ai-website-cloner-template
- Licencia: **MIT** (la plantilla y su método; no otorga derechos sobre el sitio de referencia).
- Su método `/clone-website` es: **Map** (mapear rutas y preservar el trabajo existente),
  **Observe** (inspeccionar el sitio de referencia por secciones/componentes y estados),
  **Build** (reconstruir componentes editables e interacciones funcionales) y
  **Compare** (comparar y verificar el resultado).
- Aquí se aplicó ese método como proceso, no se copió el código Next.js de la plantilla:
  el portal ROCA sigue siendo HTML/CSS/JS propio, sin dependencias ni CDN nuevos,
  para que sirva igual en GitHub Pages y en Netlify y conserve la PWA instalable.
- El propio README de la plantilla advierte que no debe usarse para suplantación ni para
  apropiarse del diseño, logo, marca o textos de otro sitio. Eso se respetó.

## Qué se tomó de Rightmove (solo estructura de portal)

Rightmove (rightmove.co.uk) se usó únicamente como referencia de **estructura y flujo**
de un portal inmobiliario grande, ideas genéricas del sector:

- Buscador principal prominente con pestañas Comprar / Arrendar.
- Búsquedas rápidas (atajos por tipo de inmueble y operación).
- Resultados inmediatamente después del buscador, con filtros (zona, tipo, precio en COP,
  habitaciones, baños, área), ordenamiento y conteo de resultados.
- Tarjetas de resultados con foto, precio destacado, características y favorito.
- Ficha de inmueble con galería, compartir y contacto directo.
- Favoritos guardados en el navegador y vista lista/cuadrícula.
- Barra inferior móvil de accesos rápidos.

## Qué es original de ROCA

- Marca, logo, colores (azules ROCA), tipografías y todos los textos son propios.
- Identidad local: **Popayán, Cauca, Colombia**; dirección Cl. 75 Nte. #5-41,
  Rincón de la Aldea; WhatsApp +57 3118314902 y llamadas +57 3246326167.
- Servicios propios: administración de arriendos 10 % del canon + 3 % opcional de
  aseguradora, contratos $50.000 / $80.000 COP, avalúos, construcción y remodelación.
- Contacto por WhatsApp (el canal real de cierre en Popayán), portafolio PDF,
  mapa de la oficina, horario y PWA instalable con botón «Instalar app».
- Los 6 inmuebles actuales son ejemplos marcados «Ejemplo», pendientes de reemplazar
  por inmuebles reales con fotos de Google Drive.

## Lo que NO se copió

Ni el logo, ni la marca, ni textos, ni imágenes, ni fotos de inmuebles, ni iconos,
ni el diseño pixel a pixel de Rightmove. Ningún activo de ese sitio está en este portal.

## Registro 2026-12-27 — Map / Observe / Build / Compare

- **Map:** rutas propias revisadas: portada (`index.html`), simulador
  (`simulador.html`), PWA (`manifest.webmanifest`, `service-worker.js`) y
  app Android que carga el portal. No se cambió la arquitectura.
- **Observe:** secciones y estados propios: buscador Comprar/Arrendar,
  búsquedas rápidas, resultados/filtros, tarjetas/ficha, favoritos,
  simulador visible, video, galería, visita virtual, contacto y barra móvil.
  Se verificó un solo `h1`, imágenes con `alt`, skip link y contactos vigentes.
- **Build:** mejora pequeña y original: la imagen principal ya no se difiere
  con `loading="lazy"` porque es prioritaria (`fetchpriority="high"`), y el
  service worker guarda cada HTML bajo su propia ruta para que el simulador
  no sobrescriba la portada sin internet. Caché PWA v15.
- **Compare:** pruebas de contrato en `tests/portal-contrato.test.mjs` y
  verificación en vivo tras publicar. Sin código, diseño, textos ni activos
  de terceros; la marca y el contenido siguen siendo de ROCA.
