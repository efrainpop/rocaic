# Patrones de interacción — evaluación 21ar/open-ui

Fecha: 2026-12-28.

## Revisión

`21ar/open-ui` recopila grabaciones de interacciones de aplicaciones reales
con guías de comportamiento. En la revisión no se encontró una licencia
declarada para reutilizar el repositorio, y las grabaciones muestran pantallas
de terceros. Por eso no se descargó, ejecutó, instaló ni copió código,
videos, textos, marcas o pantallas de ese proyecto.

## Adaptación original en ROCA

Solo se aplicaron patrones generales y propios de experiencia de uso:

- Respuesta inmediata al tocar pestañas, filtros, favoritos y controles.
- Elevación sutil de tarjetas solo con mouse/trackpad (`hover: hover`).
- Foco visible reforzado dentro de cada tarjeta.
- Animación breve al guardar favorito y al abrir la ficha.
- Carrusel con desplazamiento suave, contención de overscroll y puntos con
  área táctil de 44 × 44 px; el punto activo se alarga como píldora.
- Objetivos táctiles mínimos de 44 px en controles principales.
- Movimiento reducido: sin animaciones ni transiciones cuando el sistema lo
  solicita.
- Rendimiento: animaciones CSS de `transform`/`opacity`, sin librerías,
  sin JavaScript nuevo y sin activos externos.

La marca, colores, textos y componentes siguen siendo los de ROCA
Inmobiliaria & Constructora, Popayán, Cauca, Colombia.
