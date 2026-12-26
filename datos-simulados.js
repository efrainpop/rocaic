// DATOS SIMULADOS DE DEMOSTRACIÓN — NO son precios reales de mercado.
// Estructura lista para reemplazar por una API autorizada futura:
// cada ciudad trae precio base por m² (COP) por tipo de inmueble.
// Cuando existan datos reales autorizados, sustituir este objeto por la
// respuesta de la API manteniendo la misma forma.
(function (global) {
  "use strict";
  var DATOS = {
    version: "demo-1",
    simulados: true,
    moneda: "COP",
    // Precio base simulado por m²/mes según tipo. Valores de ejemplo.
    ciudades: {
      "Bogotá":        { region: "Andina",  baseM2: { casa: 22000, apartamento: 26000, apartaestudio: 34000, local: 45000, habitacion: 38000 }, confianza: "media" },
      "Medellín":      { region: "Andina",  baseM2: { casa: 20000, apartamento: 24000, apartaestudio: 31000, local: 42000, habitacion: 34000 }, confianza: "media" },
      "Cali":          { region: "Andina",  baseM2: { casa: 15000, apartamento: 17500, apartaestudio: 23000, local: 32000, habitacion: 26000 }, confianza: "media" },
      "Barranquilla":  { region: "Caribe",  baseM2: { casa: 14000, apartamento: 16500, apartaestudio: 22000, local: 30000, habitacion: 24000 }, confianza: "media" },
      "Cartagena":     { region: "Caribe",  baseM2: { casa: 16000, apartamento: 20000, apartaestudio: 27000, local: 38000, habitacion: 30000 }, confianza: "media" },
      "Bucaramanga":   { region: "Andina",  baseM2: { casa: 13000, apartamento: 15500, apartaestudio: 21000, local: 28000, habitacion: 23000 }, confianza: "media" },
      "Popayán":       { region: "Cauca",   baseM2: { casa: 11000, apartamento: 13000, apartaestudio: 18000, local: 25000, habitacion: 20000 }, confianza: "media" },
      "Santander de Quilichao": { region: "Cauca", baseM2: { casa: 8000, apartamento: 9500, apartaestudio: 13000, local: 18000, habitacion: 15000 }, confianza: "baja" },
      "Piendamó":      { region: "Cauca",   baseM2: { casa: 7000, apartamento: 8500, apartaestudio: 11500, local: 16000, habitacion: 13000 }, confianza: "baja" },
      "Timbío":        { region: "Cauca",   baseM2: { casa: 6500, apartamento: 8000, apartaestudio: 11000, local: 15000, habitacion: 12000 }, confianza: "baja" },
      "Villa Rica":    { region: "Cauca",   baseM2: { casa: 7000, apartamento: 8500, apartaestudio: 11500, local: 16000, habitacion: 13000 }, confianza: "baja" },
      "Puerto Tejada": { region: "Cauca",   baseM2: { casa: 7500, apartamento: 9000, apartaestudio: 12500, local: 17500, habitacion: 14500 }, confianza: "baja" },
      "El Tambo":      { region: "Cauca",   baseM2: { casa: 6000, apartamento: 7500, apartaestudio: 10500, local: 14000, habitacion: 11500 }, confianza: "baja" },
      "Silvia":        { region: "Cauca",   baseM2: { casa: 6500, apartamento: 8000, apartaestudio: 11000, local: 15000, habitacion: 12000 }, confianza: "baja" },
      "Patía (El Bordo)": { region: "Cauca", baseM2: { casa: 6000, apartamento: 7500, apartaestudio: 10500, local: 14500, habitacion: 11500 }, confianza: "baja" }
    },
    // Fallback geográfico: si la ciudad no está, se usa el promedio regional simulado.
    regiones: {
      "Andina": { baseM2: { casa: 16000, apartamento: 19000, apartaestudio: 25000, local: 34000, habitacion: 28000 } },
      "Caribe": { baseM2: { casa: 15000, apartamento: 18000, apartaestudio: 24500, local: 34000, habitacion: 27000 } },
      "Cauca":  { baseM2: { casa: 7500,  apartamento: 9000,  apartaestudio: 12500, local: 17500, habitacion: 14500 } },
      "Otra":   { baseM2: { casa: 12000, apartamento: 14500, apartaestudio: 20000, local: 27000, habitacion: 22000 } }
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
    // (fincaraiz.csv / ciencuadras.csv, 2024). Solo estructura:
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
