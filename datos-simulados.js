// DATOS SIMULADOS DE DEMOSTRACIÓN — NO son precios reales de mercado.
// Estructura lista para reemplazar por una API autorizada futura:
// ROCA solo está en Popayán: único precio base por m² (COP) por tipo.
// Cuando existan datos reales autorizados, sustituir este objeto por la
// respuesta de la API manteniendo la misma forma.
(function (global) {
  "use strict";
  var DATOS = {
    version: "popayan-1",
    simulados: true,
    moneda: "COP",
    // Precio base simulado por m²/mes según tipo. Valores de ejemplo.
    ciudades: {
      "Popayán":       { region: "Cauca",   baseM2: { casa: 11000, apartamento: 13000, apartaestudio: 18000, local: 25000, habitacion: 20000 }, confianza: "media" }
    },
    // Referencia regional de Popayán/Cauca para tipos sin base directa.
    regiones: {
      "Cauca":  { baseM2: { casa: 7500,  apartamento: 9000,  apartaestudio: 12500, local: 17500, habitacion: 14500 } }
    },
    // Ajustes simulados (fracción sobre el estimado).
    ajustes: {
      porHabitacionExtra: 0.04,   // desde la 2.ª habitación, máx. 4 extras
      porBanoExtra: 0.05,         // desde el 2.º baño, máx. 3 extras
      parqueadero: 0.08,
      amoblado: 0.25,
      administracionIncluida: 0.10,
      mascotas: 0.02,
      porEstrato: { "1": -0.20, "2": -0.12, "3": -0.05, "4": 0.05, "5": 0.15, "6": 0.25 },
      // Antigüedad: variable presente en el ejemplo Rent House (2024).
      porAntiguedad: { "nuevo": 0.08, "1-5": 0.04, "6-10": 0, "11-20": -0.05, "mas-20": -0.10 }
    },
    // Esquema compatible con las columnas del ejemplo Rent House
    // (ejemplo histórico 2024). Solo estructura:
    // NO se usan sus precios, URLs ni coordenadas como datos vigentes.
    esquemaEjemploRentHouse: {
      columnasOrigen: ["estrato", "url", "tipo", "baths", "rooms", "area", "precio", "antiguedad", "ciudad", "departamento", "lat", "long"],
      equivalencias: {
        estrato: "estrato", tipo: "tipo", baths: "banos", rooms: "habitaciones",
        area: "area", precio: "canonMensual (solo con fuente autorizada y vigente)",
        antiguedad: "antiguedad", ciudad: "ciudad", departamento: "departamento"
      },
      excluidas: ["url", "lat", "long"],
      nota: "url y coordenadas se excluyen para no republicar anuncios ni ubicaciones exactas de terceros."
    },
    // Amplitud del rango según confianza.
    rango: { alta: 0.10, media: 0.15, baja: 0.25 }
  };
  global.ROCA_DATOS_SIMULADOS = DATOS;
  if (typeof module !== "undefined" && module.exports) module.exports = DATOS;
})(typeof window !== "undefined" ? window : globalThis);
