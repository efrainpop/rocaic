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
