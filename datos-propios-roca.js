// DATOS PROPIOS DE ROCA — anonimizados y agregados.
// Fuente: fichas y afiches internos de ROCA Inmobiliaria & Constructora
// revisados el 2026-12-26 en la carpeta ARRENDAMIENTOS de Drive y en la
// vista previa de casa María Occidente. Sin nombres, teléfonos, direcciones
// exactas, fotos ni documentos personales.
//
// OJO: los precios con precioHistorico son de fichas 2024. NO son precios
// vigentes ni canon actual: sirven solo como referencia histórica marcada
// con fecha para calibrar Popayán. Los registros con precioHistorico null
// están "por confirmar" y NO entran en ningún cálculo.
(function (global) {
  "use strict";
  var DATOS_PROPIOS = {
    version: "propios-2026-12-26",
    fuente: "ROCA Inmobiliaria & Constructora, fichas internas",
    aviso: "Datos propios históricos de ROCA (fichas 2024), no precios vigentes",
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
      // Unidades casa María Occidente confirmadas por Efrain el 2026-12-26.
      // Precio y disponibilidad aún sin confirmar: no entran en el cálculo.
      {
        ciudad: "Popayán",
        zonaGeneral: "María Occidente, vía principal",
        tipo: "local",
        area: 20,
        habitaciones: 0,
        banos: 1,
        precioHistorico: null,
        fecha: "2026-12-26",
        fuente: "ROCA, por confirmar",
        nota: "Local tienda 20 m². Canon actual y disponibilidad por confirmar."
      },
      {
        ciudad: "Popayán",
        zonaGeneral: "María Occidente, vía principal",
        tipo: "local",
        area: 20,
        habitaciones: 0,
        banos: 1,
        precioHistorico: null,
        fecha: "2026-12-26",
        fuente: "ROCA, por confirmar",
        nota: "Local peluquería 20 m². Canon actual y disponibilidad por confirmar."
      },
      {
        ciudad: "Popayán",
        zonaGeneral: "María Occidente, vía principal",
        tipo: "apartamento",
        area: null,
        habitaciones: 3,
        banos: 1,
        precioHistorico: null,
        fecha: "2026-12-26",
        fuente: "ROCA, por confirmar",
        nota: "Apartamento 1 piso, 3 habitaciones. Área, canon y disponibilidad por confirmar."
      },
      {
        ciudad: "Popayán",
        zonaGeneral: "María Occidente, vía principal",
        tipo: "apartamento",
        area: null,
        habitaciones: 4,
        banos: null,
        precioHistorico: null,
        fecha: "2026-12-26",
        fuente: "ROCA, por confirmar",
        nota: "Apartamento 2 piso, 4 habitaciones. Baños, área, canon y disponibilidad por confirmar."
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
