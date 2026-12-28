// DATOS PROPIOS DE ROCA — anonimizados y agregados.
// Fuente: fichas y afiches internos de ROCA Inmobiliaria & Constructora
// revisados el 2026-12-26 en la carpeta ARRENDAMIENTOS de Drive y en la
// vista previa de casa María Occidente. Sin nombres, teléfonos, direcciones
// exactas, fotos ni documentos personales.
//
// OJO: precioActual = canon confirmado por Efrain el 2026-12-26 (casa
// María Occidente); sin disponibilidad: canon de referencia, no oferta vigente.
// precioHistorico = fichas 2024, NO precios vigentes: referencia histórica
// marcada con fecha. Si hay canon actual del mismo tipo, manda el actual.
(function (global) {
  "use strict";
  var DATOS_PROPIOS = {
    version: "muestra-popayan-2026-12-28-57",
    fuente: "ROCA Inmobiliaria & Constructora, fichas internas",
    aviso: "Simulador basado en muestras de mercado en Popayán (agregados anonimizados) y referencias ROCA. Estimación comercial, no avalúo",
    // Agregado anonimizado de muestra en Popayán: sin enlaces, fotos,
    // textos, nombres ni direcciones. Solo apartamentos (17 muestras);
    // mediana de canon $1.500.000, área mediana 90 m² y precio/m²
    // mediano recortado $15.000 para reducir extremos.
    // Revisión agregada aportada el 2026-12-28: 57 registros únicos de
    // arriendo en Popayán. El resumen no trae medianas por tipo, así que
    // NO se recalibra ningún precio con las 5 filas de ejemplo ni se
    // mezclan vivienda y comercial. Solo se usa la cobertura para
    // transparentar confianza y límites. Sin fuentes, enlaces ni datos
    // de terceros en la página/app.
    muestraGeneral: {
      registros: 57,
      fecha: "2026-12-28",
      cobertura: { area: 50, habitaciones: 44, banos: 34, barrio: 28, estrato: 20 },
      grupos: {
        vivienda: ["apartamento", "apartaestudio", "casa", "habitacion"],
        comercial: ["local", "bodega"]
      },
      nota: "Vivienda y comercial se mantienen separados; sin mediana por tipo en el resumen no se inventa una base nueva."
    },
    agregadosMuestra: {
      "Popayán": {
        apartamento: { muestras: 17, canonMediano: 1500000, areaMediana: 90, precioM2: 15000, fecha: "2026-12-28" }
      }
    },
    registros: [
      {
        ciudad: "Popayán",
        zonaGeneral: "Centro histórico",
        tipo: "apartaestudio",
        area: null,
        habitaciones: 1,
        banos: 1,
        precioHistorico: 700000,
        fecha: "2024",
        fuente: "ROCA, ficha 2024",
        nota: "Sin amoblar. Área no consta en la ficha."
      },
      {
        ciudad: "Popayán",
        zonaGeneral: "Centro histórico",
        tipo: "apartaestudio",
        area: null,
        habitaciones: 1,
        banos: 1,
        precioHistorico: 800000,
        fecha: "2024",
        fuente: "ROCA, ficha 2024",
        nota: "Amoblado. Área no consta en la ficha."
      },
      {
        ciudad: "Popayán",
        zonaGeneral: "Occidente, cerca de galería",
        tipo: "casa",
        area: null,
        habitaciones: 4,
        banos: 1,
        precioHistorico: 700000,
        fecha: "2024",
        fuente: "ROCA, ficha 2024",
        nota: "Con servicios incluidos. Área no consta en la ficha."
      },
      {
        ciudad: "Popayán",
        zonaGeneral: "María Occidente, zona comercial",
        tipo: "local",
        area: 15,
        habitaciones: 0,
        banos: 1,
        precioHistorico: 700000,
        fecha: "2024",
        fuente: "ROCA, afiche 2024",
        nota: "Local 3 m × 5 m. Precio histórico, no vigente."
      },
      // Unidades casa María Occidente: canon actual confirmado por Efrain
      // el 2026-12-26. Sin disponibilidad en las 4 unidades; canon de referencia, no oferta vigente.
      {
        ciudad: "Popayán",
        zonaGeneral: "María Occidente, vía principal",
        tipo: "local",
        area: 20,
        habitaciones: 0,
        banos: 1,
        precioActual: 700000,
        disponibilidad: "sin disponibilidad",
        fecha: "2026-12-26",
        fuente: "ROCA, canon confirmado 2026-12-26",
        nota: "Local tienda 20 m². Canon $700.000 confirmado; sin disponibilidad; canon de referencia, no oferta vigente."
      },
      {
        ciudad: "Popayán",
        zonaGeneral: "María Occidente, vía principal",
        tipo: "local",
        area: 20,
        habitaciones: 0,
        banos: 1,
        precioActual: 700000,
        disponibilidad: "sin disponibilidad",
        fecha: "2026-12-26",
        fuente: "ROCA, canon confirmado 2026-12-26",
        nota: "Local peluquería 20 m². Canon $700.000 confirmado; sin disponibilidad; canon de referencia, no oferta vigente."
      },
      {
        ciudad: "Popayán",
        zonaGeneral: "María Occidente, vía principal",
        tipo: "apartamento",
        area: null,
        habitaciones: 3,
        banos: 1,
        precioActual: 730000,
        disponibilidad: "sin disponibilidad",
        fecha: "2026-12-26",
        fuente: "ROCA, canon confirmado 2026-12-26",
        nota: "Apartamento 1 piso, 3 habitaciones. Canon $730.000 confirmado; área y sin disponibilidad; canon de referencia, no oferta vigente."
      },
      {
        ciudad: "Popayán",
        zonaGeneral: "María Occidente, vía principal",
        tipo: "apartamento",
        area: null,
        habitaciones: 4,
        banos: null,
        precioActual: 780000,
        disponibilidad: "sin disponibilidad",
        fecha: "2026-12-26",
        fuente: "ROCA, canon confirmado 2026-12-26",
        nota: "Apartamento 2 piso, 4 habitaciones. Canon $780.000 confirmado; baños, área y sin disponibilidad; canon de referencia, no oferta vigente."
      }
    ],
    // Referencias excluidas del cálculo de arriendo, solo trazabilidad:
    excluidos: [
      "Apartamentos Villa Córdoba: sin ficha de datos (precio, habitaciones, baños y área por confirmar).",
      "Casa campestre norte de Popayán: venta sin precio en ficha 2024; no es arriendo.",
      "Santa Catalina: venta $220 millones feb 2024 con contradicción de baños; no es arriendo y precio no vigente."
    ]
  };
  global.ROCA_DATOS_PROPIOS = DATOS_PROPIOS;
  if (typeof module !== "undefined" && module.exports) module.exports = DATOS_PROPIOS;
})(typeof window !== "undefined" ? window : globalThis);
