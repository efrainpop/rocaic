// Lógica de cálculo del simulador orientativo de arriendos ROCA.
// Separada de la interfaz para reutilizarla en la web (rocaic) y en la app.
// Popayán se calibra primero con datos propios históricos de ROCA cuando
// hay coincidencia suficiente; el resto sigue con datos SIMULADOS de
// demostración. Estimación comercial, no avalúo.
(function (global) {
  "use strict";

  function redondearMil(valor) {
    return Math.round(valor / 1000) * 1000;
  }

  function validar(entrada) {
    var errores = [];
    if (!entrada || typeof entrada !== "object") errores.push("Faltan los datos del inmueble.");
    entrada = entrada || {};
    if (!entrada.ciudad) errores.push("Selecciona la ciudad o municipio.");
    if (!entrada.tipo) errores.push("Selecciona el tipo de inmueble.");
    var area = Number(entrada.area);
    if (!isFinite(area) || area <= 0) errores.push("El área debe ser mayor que 0 m².");
    if (area > 5000) errores.push("El área parece demasiado grande; revísala.");
    ["habitaciones", "banos"].forEach(function (campo) {
      var v = Number(entrada[campo] || 0);
      if (!isFinite(v) || v < 0 || v > 20) errores.push("Revisa el campo " + campo + ".");
    });
    return errores;
  }

  // Busca registros propios ROCA comparables: misma ciudad y tipo, con
  // precio histórico. Devuelve null si no hay coincidencia suficiente.
  // Con área conocida en ambos lados se compara por m²; sin área se usa
  // el canon histórico como ancla solo si habitaciones coinciden (±1).
  function comparablesPropios(entrada, datosPropios) {
    if (!datosPropios || !Array.isArray(datosPropios.registros)) return null;
    var area = Number(entrada.area);
    var hab = Math.max(0, Number(entrada.habitaciones || 0));
    var candidatos = datosPropios.registros.filter(function (r) {
      return r.ciudad === entrada.ciudad && r.tipo === entrada.tipo &&
        typeof r.precioHistorico === "number" && r.precioHistorico > 0;
    });
    if (!candidatos.length) return null;

    var conArea = candidatos.filter(function (r) { return r.area > 0; });
    if (conArea.length && area > 0) {
      var m2 = conArea.map(function (r) { return r.precioHistorico / r.area; })
        .sort(function (a, b) { return a - b; });
      var medianaM2 = m2[Math.floor(m2.length / 2)];
      return {
        modo: "m2",
        baseM2: Math.round(medianaM2),
        registros: conArea.length,
        fechas: conArea.map(function (r) { return r.fecha; }),
        fuente: datosPropios.fuente
      };
    }

    var porHabitaciones = candidatos.filter(function (r) {
      return Math.abs((r.habitaciones || 0) - hab) <= 1;
    });
    if (!porHabitaciones.length) return null;
    var precios = porHabitaciones.map(function (r) { return r.precioHistorico; })
      .sort(function (a, b) { return a - b; });
    return {
      modo: "canon",
      canonHistorico: precios[Math.floor(precios.length / 2)],
      registros: porHabitaciones.length,
      fechas: porHabitaciones.map(function (r) { return r.fecha; }),
      fuente: datosPropios.fuente
    };
  }

  // entrada: { ciudad, zona, tipo, area, habitaciones, banos,
  //            parqueadero, estrato, amoblado, administracionIncluida }
  // datos: objeto con la forma de datos-simulados.js (o futura API autorizada).
  // datosPropios (opcional): datos-propios-roca.js, solo Popayán por ahora.
  function estimar(entrada, datos, datosPropios) {
    var errores = validar(entrada);
    if (errores.length) return { ok: false, errores: errores };

    var ciudad = datos.ciudades[entrada.ciudad];
    var usoFallback = false;
    var baseM2, confianza;
    // 1) Datos propios ROCA primero (hoy solo Popayán con fichas 2024).
    var propios = comparablesPropios(entrada, datosPropios);
    var fuenteDatos = "simulados";
    if (propios && propios.modo === "m2") {
      baseM2 = propios.baseM2;
      confianza = "baja"; // pocos registros y precio histórico 2024
      fuenteDatos = "propios-historicos";
    } else if (ciudad && ciudad.baseM2[entrada.tipo]) {
      baseM2 = ciudad.baseM2[entrada.tipo];
      confianza = ciudad.confianza || "media";
    } else {
      // Fallback geográfico por región.
      var region = (ciudad && ciudad.region) || entrada.region || "Otra";
      var datosRegion = datos.regiones[region] || datos.regiones["Otra"];
      baseM2 = datosRegion.baseM2[entrada.tipo];
      confianza = "baja";
      usoFallback = true;
    }
    if (!baseM2) return { ok: false, errores: ["Tipo de inmueble no soportado."] };

    var area = Number(entrada.area);
    var estimado = baseM2 * area;
    var factores = [{
      nombre: (fuenteDatos === "propios-historicos"
        ? "Base datos propios ROCA " : "Base simulada ") + entrada.ciudad + " · " + entrada.tipo,
      detalle: "$" + baseM2.toLocaleString("es-CO") + " por m² × " + area + " m²",
      fraccion: 0
    }];

    // Ancla histórica sin área: mezcla 50/50 el canon histórico ROCA
    // (ficha 2024) con el estimado simulado, marcado como histórico.
    if (propios && propios.modo === "canon" && fuenteDatos === "simulados") {
      estimado = (estimado + propios.canonHistorico) / 2;
      confianza = "baja";
      fuenteDatos = "propios-historicos+simulados";
      factores.push({
        nombre: "Referencia propia ROCA (ficha 2024)",
        detalle: "canon histórico $" + propios.canonHistorico.toLocaleString("es-CO") +
          ", mezclado 50/50 con la base simulada; no es precio vigente",
        fraccion: 0
      });
    }

    var a = datos.ajustes;
    var hab = Math.max(0, Number(entrada.habitaciones || 0));
    var habExtra = Math.min(Math.max(hab - 1, 0), 4);
    if (habExtra > 0) factores.push({ nombre: hab + " habitaciones", detalle: "+" + Math.round(a.porHabitacionExtra * 100) + "% por habitación extra", fraccion: a.porHabitacionExtra * habExtra });

    var banos = Math.max(0, Number(entrada.banos || 0));
    var banoExtra = Math.min(Math.max(banos - 1, 0), 3);
    if (banoExtra > 0) factores.push({ nombre: banos + " baños", detalle: "+" + Math.round(a.porBanoExtra * 100) + "% por baño extra", fraccion: a.porBanoExtra * banoExtra });

    if (entrada.parqueadero) factores.push({ nombre: "Parqueadero", detalle: "+" + Math.round(a.parqueadero * 100) + "%", fraccion: a.parqueadero });
    if (entrada.amoblado) factores.push({ nombre: "Amoblado", detalle: "+" + Math.round(a.amoblado * 100) + "%", fraccion: a.amoblado });
    if (entrada.administracionIncluida) factores.push({ nombre: "Administración incluida", detalle: "+" + Math.round(a.administracionIncluida * 100) + "%", fraccion: a.administracionIncluida });

    var estrato = String(entrada.estrato || "");
    if (estrato && a.porEstrato[estrato] !== undefined) {
      var f = a.porEstrato[estrato];
      factores.push({ nombre: "Estrato " + estrato, detalle: (f >= 0 ? "+" : "") + Math.round(f * 100) + "%", fraccion: f });
    }

    // Variables tomadas del ejemplo Rent House: antigüedad y mascotas.
    var antiguedad = String(entrada.antiguedad || "");
    if (antiguedad && a.porAntiguedad && a.porAntiguedad[antiguedad] !== undefined) {
      var fa = a.porAntiguedad[antiguedad];
      if (fa !== 0) factores.push({ nombre: "Antigüedad " + antiguedad, detalle: (fa >= 0 ? "+" : "") + Math.round(fa * 100) + "%", fraccion: fa });
    }
    if (entrada.mascotas && a.mascotas) factores.push({ nombre: "Acepta mascotas", detalle: "+" + Math.round(a.mascotas * 100) + "%", fraccion: a.mascotas });

    var ajusteTotal = factores.reduce(function (s, x) { return s + x.fraccion; }, 0);
    estimado = estimado * (1 + ajusteTotal);

    var amplitud = datos.rango[confianza] || 0.20;
    return {
      ok: true,
      simulado: fuenteDatos !== "propios-historicos",
      fuenteDatos: fuenteDatos,
      registrosPropios: propios ? propios.registros : 0,
      fechasPropias: propios ? propios.fechas : [],
      aviso: "Estimación comercial, no avalúo",
      ciudad: entrada.ciudad,
      zona: entrada.zona || "",
      tipo: entrada.tipo,
      area: area,
      baseM2: baseM2,
      usoFallback: usoFallback,
      confianza: confianza,
      estimado: redondearMil(estimado),
      bajo: redondearMil(estimado * (1 - amplitud)),
      alto: redondearMil(estimado * (1 + amplitud)),
      // Indicadores tipo tablero (ejemplo Power BI de Rent House),
      // calculados solo con los datos simulados de demostración.
      indicadores: {
        precioM2Estimado: Math.round(estimado / area),
        amplitudRangoPct: Math.round(amplitud * 100),
        ajusteTotalPct: Math.round(ajusteTotal * 100),
        fuente: fuenteDatos === "propios-historicos"
          ? "Datos propios ROCA, fichas 2024 (" + propios.registros + " registro(s)); no precio vigente"
          : fuenteDatos === "propios-historicos+simulados"
            ? "Datos propios ROCA 2024 (" + propios.registros + " registro(s)) + datos simulados"
            : "Datos simulados de demostración"
      },
      factores: factores
    };
  }

  var api = { estimar: estimar, validar: validar };
  global.ROCA_SIMULADOR = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
