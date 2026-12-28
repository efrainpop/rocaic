// Lógica de cálculo del simulador orientativo de arriendos ROCA.
// Separada de la interfaz para reutilizarla en la web (rocaic) y en la app.
// Popayán se calibra primero con datos propios de ROCA (canon actual
// confirmado 2026-12-26 manda sobre fichas históricas 2024) cuando
// hay coincidencia suficiente; el resto sigue con datos SIMULADOS de
// demostración. ROCA solo está en Popayán: no se estiman otras ciudades.
// Estimación comercial, no avalúo.
(function (global) {
  "use strict";

  function redondearMil(valor) {
    return Math.round(valor / 1000) * 1000;
  }

  // Guarda numérica: NaN, null, undefined o texto no numérico valen 0
  // en ajustes, para que un dato faltante nunca contamine el estimado.
  function numeroSeguro(valor) {
    var n = Number(valor);
    return isFinite(n) ? n : 0;
  }

  function validar(entrada) {
    var errores = [];
    if (!entrada || typeof entrada !== "object") errores.push("Faltan los datos del inmueble.");
    entrada = entrada || {};
    if (entrada.ciudad !== "Popayán") errores.push("El simulador de ROCA solo está disponible para Popayán.");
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

  function precioPropio(r) {
    return (typeof r.precioActual === "number" && r.precioActual > 0)
      ? r.precioActual : r.precioHistorico;
  }
  function mediana(valores) {
    var v = valores.slice().sort(function (a, b) { return a - b; });
    var m = Math.floor(v.length / 2);
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }

  // Busca registros propios ROCA comparables: misma ciudad y tipo, con
  // canon actual o precio histórico. Si hay canon actual del tipo, se
  // usan solo esos. Devuelve null si no hay coincidencia suficiente.
  // Con área conocida en ambos lados se compara por m²; sin área se usa
  // el canon como ancla si habitaciones coinciden (exacto primero, ±1).
  function comparablesPropios(entrada, datosPropios) {
    if (!datosPropios || !Array.isArray(datosPropios.registros)) return null;
    var area = Number(entrada.area);
    var hab = Math.max(0, Number(entrada.habitaciones || 0));
    var candidatos = datosPropios.registros.filter(function (r) {
      return r.ciudad === entrada.ciudad && r.tipo === entrada.tipo &&
        typeof precioPropio(r) === "number" && precioPropio(r) > 0;
    });
    if (!candidatos.length) return null;
    var actuales = candidatos.filter(function (r) {
      return typeof r.precioActual === "number" && r.precioActual > 0;
    });
    var vigencia = actuales.length ? "actual" : "historico";
    if (actuales.length) candidatos = actuales;

    var conArea = candidatos.filter(function (r) { return r.area > 0; });
    if (conArea.length && area > 0) {
      var medianaM2 = mediana(conArea.map(function (r) { return precioPropio(r) / r.area; }));
      return {
        modo: "m2",
        vigencia: vigencia,
        baseM2: Math.round(medianaM2),
        registros: conArea.length,
        fechas: conArea.map(function (r) { return r.fecha; }),
        fuente: datosPropios.fuente
      };
    }

    var porHabitaciones = candidatos.filter(function (r) {
      return (r.habitaciones || 0) === hab;
    });
    if (!porHabitaciones.length) {
      porHabitaciones = candidatos.filter(function (r) {
        return Math.abs((r.habitaciones || 0) - hab) <= 1;
      });
    }
    if (!porHabitaciones.length) return null;
    var canon = mediana(porHabitaciones.map(precioPropio));
    return {
      modo: "canon",
      vigencia: vigencia,
      canonReferencia: canon,
      canonHistorico: canon,
      registros: porHabitaciones.length,
      fechas: porHabitaciones.map(function (r) { return r.fecha; }),
      fuente: datosPropios.fuente
    };
  }

  // entrada: { ciudad, zona, tipo, area, habitaciones, banos,
  //            parqueadero, estrato, amoblado, administracionIncluida }
  // datos: objeto con la forma de datos-simulados.js (o futura API autorizada).
  // datosPropios (opcional): datos-propios-roca.js, solo Popayán por ahora.
  // Factores de ajuste con topes: máx. 4 habitaciones extra y
  // 3 baños extra, para que valores extremos no inflen el estimado.
  function factoresAjuste(entrada, a) {
    a = a && typeof a === "object" ? a : {};
    var factores = [];
    var hab = Math.max(0, Number(entrada.habitaciones || 0));
    var habExtra = Math.min(Math.max(hab - 1, 0), 4);
    if (habExtra > 0) factores.push({ nombre: hab + " habitaciones", detalle: "+" + Math.round(numeroSeguro(a.porHabitacionExtra) * 100) + "% por habitación extra", fraccion: numeroSeguro(a.porHabitacionExtra) * habExtra });

    var banos = Math.max(0, Number(entrada.banos || 0));
    var banoExtra = Math.min(Math.max(banos - 1, 0), 3);
    if (banoExtra > 0) factores.push({ nombre: banos + " baños", detalle: "+" + Math.round(numeroSeguro(a.porBanoExtra) * 100) + "% por baño extra", fraccion: numeroSeguro(a.porBanoExtra) * banoExtra });

    if (entrada.parqueadero) factores.push({ nombre: "Parqueadero", detalle: "+" + Math.round(numeroSeguro(a.parqueadero) * 100) + "%", fraccion: numeroSeguro(a.parqueadero) });
    if (entrada.amoblado) factores.push({ nombre: "Amoblado", detalle: "+" + Math.round(numeroSeguro(a.amoblado) * 100) + "%", fraccion: numeroSeguro(a.amoblado) });
    if (entrada.administracionIncluida) factores.push({ nombre: "Administración incluida", detalle: "+" + Math.round(numeroSeguro(a.administracionIncluida) * 100) + "%", fraccion: numeroSeguro(a.administracionIncluida) });

    var estrato = String(entrada.estrato || "");
    if (estrato && a.porEstrato && a.porEstrato[estrato] !== undefined) {
      var f = numeroSeguro(a.porEstrato[estrato]);
      factores.push({ nombre: "Estrato " + estrato, detalle: (f >= 0 ? "+" : "") + Math.round(f * 100) + "%", fraccion: f });
    }

    // Variables tomadas del ejemplo Rent House: antigüedad y mascotas.
    var antiguedad = String(entrada.antiguedad || "");
    if (antiguedad && a.porAntiguedad && a.porAntiguedad[antiguedad] !== undefined) {
      var fa = numeroSeguro(a.porAntiguedad[antiguedad]);
      if (fa !== 0) factores.push({ nombre: "Antigüedad " + antiguedad, detalle: (fa >= 0 ? "+" : "") + Math.round(fa * 100) + "%", fraccion: fa });
    }
    if (entrada.mascotas && a.mascotas) factores.push({ nombre: "Acepta mascotas", detalle: "+" + Math.round(numeroSeguro(a.mascotas) * 100) + "%", fraccion: numeroSeguro(a.mascotas) });
    return factores;
  }

  function grupoTipo(tipo, datosPropios) {
    var grupos = datosPropios && datosPropios.muestraGeneral && datosPropios.muestraGeneral.grupos;
    if (grupos) {
      if ((grupos.vivienda || []).indexOf(tipo) >= 0) return "vivienda";
      if ((grupos.comercial || []).indexOf(tipo) >= 0) return "comercial";
    }
    return tipo === "local" || tipo === "bodega" ? "comercial" : "vivienda";
  }

  function agregadoMuestra(entrada, datosPropios) {
    var porCiudad = datosPropios && datosPropios.agregadosMuestra && datosPropios.agregadosMuestra[entrada.ciudad];
    var a = porCiudad && porCiudad[entrada.tipo];
    if (!a || !(a.precioM2 > 0) || !(a.muestras > 0)) return null;
    return { modo: "muestra", baseM2: a.precioM2, registros: a.muestras, fechas: [a.fecha],
      grupo: grupoTipo(entrada.tipo, datosPropios),
      muestraGeneral: datosPropios.muestraGeneral || null };
  }

  function textoFuente(fuenteDatos, propios) {
    if (fuenteDatos === "muestra-popayan") {
      var g = propios && propios.muestraGeneral;
      var extra = g ? "; revisión de " + g.registros + " registros en Popayán, vivienda y comercial separados, cobertura área " + g.cobertura.area + "/" + g.registros + ", barrio " + g.cobertura.barrio + "/" + g.registros + ", estrato " + g.cobertura.estrato + "/" + g.registros : "";
      return "Simulador basado en muestras de mercado en Popayán (" + (propios ? propios.registros : 0) + " apartamentos, agregado anonimizado" + extra + "). Estimación comercial, no avalúo";
    }
    var n = propios ? propios.registros : 0;
    if (fuenteDatos === "propios-actuales") return "Datos propios ROCA, canon de referencia confirmado 2026-12-26 (" + n + " registro(s)); sin disponibilidad, no oferta vigente";
    if (fuenteDatos === "propios-historicos") return "Datos propios ROCA, fichas 2024 (" + n + " registro(s)); no precio vigente";
    if (fuenteDatos === "propios-actuales+simulados") return "Datos propios ROCA, canon de referencia confirmado 2026-12-26 sin disponibilidad (" + n + " registro(s)) + datos simulados; no oferta vigente";
    if (fuenteDatos === "propios-historicos+simulados") return "Datos propios ROCA 2024 (" + n + " registro(s)) + datos simulados";
    return "Datos simulados de demostración";
  }

  function elegirBase(entrada, datos, propios) {
    datos = datos && typeof datos === "object" ? datos : {};
    var ciudades = datos.ciudades && typeof datos.ciudades === "object" ? datos.ciudades : {};
    var regiones = datos.regiones && typeof datos.regiones === "object" ? datos.regiones : {};
    var ciudad = ciudades[entrada.ciudad];
    if (propios && propios.modo === "muestra") {
      return { baseM2: propios.baseM2, usoFallback: false, confianza: "media", fuenteDatos: "muestra-popayan" };
    }
    if (propios && propios.modo === "m2") {
      return { baseM2: propios.baseM2, usoFallback: false,
        confianza: propios.vigencia === "actual" && propios.registros >= 2 ? "media" : "baja",
        fuenteDatos: propios.vigencia === "actual" ? "propios-actuales" : "propios-historicos" };
    }
    var baseCiudad = ciudad && ciudad.baseM2 ? ciudad.baseM2[entrada.tipo] : null;
    if (isFinite(Number(baseCiudad)) && Number(baseCiudad) > 0) {
      return { baseM2: Number(baseCiudad), usoFallback: false,
        confianza: ciudad.confianza || "media", fuenteDatos: "simulados" };
    }
    // Fallback regional: tipo sin base directa en la ciudad.
    var region = (ciudad && ciudad.region) || "Cauca";
    var datosRegion = regiones[region];
    var baseRegion = datosRegion && datosRegion.baseM2 ? datosRegion.baseM2[entrada.tipo] : null;
    if (!isFinite(Number(baseRegion)) || Number(baseRegion) <= 0) {
      return { baseM2: null, usoFallback: true, confianza: "baja", fuenteDatos: "simulados" };
    }
    return { baseM2: Number(baseRegion), usoFallback: true,
      confianza: "baja", fuenteDatos: "simulados" };
  }

  function estimar(entrada, datos, datosPropios) {
    var errores = validar(entrada);
    if (errores.length) return { ok: false, errores: errores };
    if (!datos || !datos.ciudades || !datos.regiones || !datos.ajustes || !datos.rango) {
      return { ok: false, errores: ["Faltan los datos de referencia del simulador."] };
    }

    var propios = agregadoMuestra(entrada, datosPropios) || comparablesPropios(entrada, datosPropios);
    var base = elegirBase(entrada, datos, propios);
    var baseM2 = base.baseM2, confianza = base.confianza;
    var usoFallback = base.usoFallback, fuenteDatos = base.fuenteDatos;
    if (!isFinite(Number(baseM2)) || Number(baseM2) <= 0) {
      return { ok: false, errores: ["Tipo de inmueble no soportado."],
        usoFallback: usoFallback, confianza: confianza, fuenteDatos: fuenteDatos };
    }
    baseM2 = Number(baseM2);

    var area = Number(entrada.area);
    var estimado = baseM2 * area;
    var factores = [{
      nombre: (fuenteDatos === "muestra-popayan"
        ? "Base muestra de mercado " : fuenteDatos.indexOf("propios-") === 0
        ? "Base datos propios ROCA " : "Base simulada ") + entrada.ciudad + " · " + entrada.tipo,
      detalle: "$" + baseM2.toLocaleString("es-CO") + " por m² × " + area + " m²",
      fraccion: 0
    }];

    // Ancla sin área: mezcla 50/50 el canon propio ROCA (actual
    // 2026-12-26 o histórico 2024) con el estimado simulado.
    if (propios && propios.modo === "canon" && fuenteDatos === "simulados") {
      estimado = (estimado + propios.canonReferencia) / 2;
      confianza = "baja";
      fuenteDatos = (propios.vigencia === "actual"
        ? "propios-actuales+simulados" : "propios-historicos+simulados");
      factores.push({
        nombre: propios.vigencia === "actual"
          ? "Referencia propia ROCA (canon confirmado 2026-12-26)"
          : "Referencia propia ROCA (ficha 2024)",
        detalle: "canon de referencia $" + propios.canonReferencia.toLocaleString("es-CO") +
          ", mezclado 50/50 con la base simulada" +
          (propios.vigencia === "actual"
            ? "; canon de referencia sin disponibilidad, no es oferta vigente"
            : "; no es precio vigente"),
        fraccion: 0
      });
    }

    if (datosPropios && datosPropios.muestraGeneral && fuenteDatos !== "muestra-popayan") {
      var mg = datosPropios.muestraGeneral;
      factores.push({
        nombre: "Muestra Popayán revisada (" + grupoTipo(entrada.tipo, datosPropios) + ")",
        detalle: mg.registros + " registros agregados; vivienda y comercial separados. Sin mediana por tipo suficiente en el resumen, este tipo no se recalibra con filas sueltas",
        fraccion: 0
      });
    }
    factores = factores.concat(factoresAjuste(entrada, datos.ajustes));

    var ajusteTotal = factores.reduce(function (s, x) {
      return s + numeroSeguro(x && x.fraccion);
    }, 0);
    // Multiplicador acotado: piso 0.3 y techo 2.0. Dentro del rango
    // no cambia el cálculo; si hay recorte queda trazabilidad en
    // factores (fraccion 0: ya está aplicado en el multiplicador).
    var multiplicadorBruto = 1 + ajusteTotal;
    var multiplicador = Math.min(2.0, Math.max(0.3, multiplicadorBruto));
    if (multiplicadorBruto !== multiplicador) {
      factores.push({
        nombre: "Recorte del multiplicador de ajuste",
        detalle: "multiplicador " + multiplicadorBruto.toFixed(2) +
          " acotado a " + multiplicador.toFixed(2) +
          (multiplicadorBruto > 2.0 ? " (techo 2.0)" : " (piso 0.3)"),
        fraccion: 0
      });
    }
    estimado = estimado * multiplicador;

    var amplitud = datos.rango[confianza] || 0.20;
    return {
      ok: true,
      simulado: fuenteDatos !== "propios-historicos" && fuenteDatos !== "propios-actuales" && fuenteDatos !== "muestra-popayan",
      fuenteDatos: fuenteDatos,
      registrosPropios: propios ? propios.registros : 0,
      grupo: grupoTipo(entrada.tipo, datosPropios),
      muestraGeneral: datosPropios && datosPropios.muestraGeneral ? datosPropios.muestraGeneral : null,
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
        multiplicadorAjuste: multiplicador,
        fuente: textoFuente(fuenteDatos, propios)
      },
      factores: factores
    };
  }

  var api = { estimar: estimar, validar: validar };
  global.ROCA_SIMULADOR = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
