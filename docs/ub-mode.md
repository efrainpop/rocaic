# Método ub-mode aplicado al portal ROCA

Referencia: https://github.com/unclebob/ub-mode (licencia MIT).
Es una skill de método para agentes, no código para la página:
no se copió su texto ni se instaló nada en producción.

## Cómo se aplica aquí

1. **First Make it Work** — TDD: prueba que falla primero,
   cambio mínimo que la pasa. Probar comportamiento visible,
   no implementación.
2. **Then Make it Right** — funciones pequeñas, sin duplicación
   evidente, topes y límites exactos probados (idea CRAP < 10 y
   duplicación < 0.8 de las herramientas compañeras crapper/dryer,
   sin afirmar esa cifra sin correrlas), y mutación manual:
   cambiar una constante y verificar que las pruebas lo detectan
   (idea de mutator: matar sobrevivientes, borrar código muerto).
3. **Practice** — cambios pequeños, verificados y registrados;
   subir solo lo seguro y comprobar el sitio en vivo.

## Pruebas

```bash
node --test "tests/*.test.mjs"
```

Cubren el simulador (`simulador.js`, lógica pura): validación y
límites exactos, rango ordenado, canon propio actual de Popayán
sin disponibilidad, fallback regional, tipo no soportado, falta
de datos sin excepción, topes de habitaciones/baños y dirección
de los ajustes.

## Registro 2026-12-27

- Prueba nueva en rojo: `estimar` sin datos lanzaba excepción.
- Corrección mínima: devuelve error claro.
- Refactor: factores de ajuste extraídos a `factoresAjuste`
  sin cambiar resultados.
- Mutante manual (tope habitaciones 4 → 40): eliminado por
  las pruebas.
- Caché PWA subida a v10 por el cambio en `simulador.js`.

## Registro 2026-12-27 (corre todo)

- Herramientas oficiales crapper/dryer/mutator: clonadas, pero el
  control de seguridad del entorno marcó ese código descargado como
  no confiable para ejecución; no se corrieron. Se aplicaron
  equivalentes verificables propios, sin pago.
- Cobertura (node --experimental-test-coverage): simulador.js
  97,03 % líneas, 87,10 % ramas; total medido 98,38 % líneas.
- CRAP equivalente: con esa cobertura, CRAP ≈ complejidad de cada
  función; `estimar` se refactorizó extrayendo `elegirBase` y
  `textoFuente` sin cambiar resultados exactos probados. El DOM del
  portal (portal.js, visita-virtual.js) sigue sin cobertura
  automática, así que no se afirma CRAP < 10 en todo el portal.
- Duplicación equivalente (bloques normalizados de 6 líneas):
  repetidos solo en datos (inmuebles/datos simulados/propios),
  esperable en fichas; sin bloques duplicados de lógica ≥ 0,8
  detectados por este método.
- Mutación equivalente: 12 mutantes sobre simulador.js, 11
  eliminados (92 %). Sobreviviente: amplitud por defecto 0,20,
  inalcanzable con los datos actuales (todas las confianzas tienen
  amplitud definida); se deja documentado, no se borra el fallback.
- Pruebas: 14/14. Caché PWA v11.

## Registro 2026-12-27 — portal y app

- TDD: nuevas pruebas de contrato del portal
  (`tests/portal-contrato.test.mjs`) salieron primero en rojo en dos
  comportamientos: imagen principal prioritaria diferida y service worker
  guardando cualquier HTML como `index.html`.
- Corrección mínima: quitar `loading="lazy"` de la imagen principal y
  guardar cada HTML bajo su propia ruta, con respaldo a portada solo si la
  ruta pedida no está en caché. Caché PWA v15.
- Las pruebas protegen marca Popayán/Cauca, contactos vigentes, ausencia de
  datos viejos, buscador, botón del simulador, manifiesto instalable y
  accesibilidad básica. No se afirma CRAP < 10 del DOM completo.
