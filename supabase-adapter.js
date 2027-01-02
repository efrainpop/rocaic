// Adaptador de SOLO LECTURA Supabase -> portal público de ROCA.
//
// Sin configuración válida, con error de red o sin filas disponibles,
// devuelve null y portal.js sigue usando inmuebles.js (comportamiento
// actual intacto). Con configuración, lee por REST solo los inmuebles
// estado='disponible' (la política RLS pública ya limita eso; el
// filtro va también en la consulta). Nunca escribe nada y nunca usa
// service_role: solo la clave anon/publishable como header apikey.
(function (global) {
  "use strict";

  var CAMPOS = "id,titulo,operacion,tipo,zona,precio,habitaciones,banos,area,descripcion,estado,destacado,fotos";

  function esPlaceholder(valor) {
    var v = String(valor || "").trim();
    return !v || /PEGA_AQUI|ejemplo|placeholder|tu-proyecto/i.test(v);
  }

  function configValida(config) {
    if (!config || esPlaceholder(config.supabaseUrl) || esPlaceholder(config.supabaseAnonKey))
      return null;
    var url = String(config.supabaseUrl).trim().replace(/\/+$/, "");
    if (!/^https:\/\/[^\s/]+$/.test(url)) return null;
    if (/service[_-]?role/i.test(String(config.supabaseAnonKey))) return null;
    return { url: url, anonKey: String(config.supabaseAnonKey).trim() };
  }

  // Fila de public.inmuebles -> forma que ya usa portal.js.
  // Devuelve null si la fila no es publicable (sin título/precio o
  // estado distinto de disponible): el portal no inventa datos.
  function mapearFila(fila) {
    if (!fila || fila.estado !== "disponible") return null;
    var precio = Number(fila.precio);
    if (!fila.titulo || !fila.zona || !Number.isFinite(precio) || precio <= 0) return null;
    if (["arriendo", "venta"].indexOf(fila.operacion) === -1) return null;
    var fotos = Array.isArray(fila.fotos)
      ? fila.fotos.filter(function (f) { return /^https:\/\//.test(String(f)); })
      : [];
    return {
      id: String(fila.id),
      titulo: String(fila.titulo),
      operacion: fila.operacion,
      tipo: String(fila.tipo || "casa"),
      zona: String(fila.zona),
      precio: precio,
      habitaciones: fila.habitaciones == null ? null : Number(fila.habitaciones),
      banos: fila.banos == null ? null : Number(fila.banos),
      area: fila.area == null ? null : Number(fila.area),
      descripcion: String(fila.descripcion || ""),
      fotos: fotos.length ? fotos : ["img/foto-pendiente-casa.webp"],
      destacado: Boolean(fila.destacado),
      estado: "disponible"
    };
  }

  function mapearFilas(filas) {
    if (!Array.isArray(filas)) return [];
    return filas.map(mapearFila).filter(Boolean);
  }

  // Promise<inmuebles[] | null>: null = usar el respaldo inmuebles.js.
  function cargarDisponibles(config, fetchImpl) {
    var cfg = configValida(config);
    if (!cfg) return Promise.resolve(null);
    var fetchFn = fetchImpl || global.fetch;
    if (typeof fetchFn !== "function") return Promise.resolve(null);
    var url = cfg.url + "/rest/v1/inmuebles?select=" + CAMPOS
      + "&estado=eq.disponible&order=destacado.desc,created_at.desc";
    var opciones = { headers: { apikey: cfg.anonKey, Accept: "application/json" } };
    var temporizador = null;
    if (typeof AbortController !== "undefined") {
      var control = new AbortController();
      opciones.signal = control.signal;
      temporizador = setTimeout(function () { control.abort(); }, 6000);
    }
    return fetchFn(url, opciones)
      .then(function (respuesta) {
        if (!respuesta.ok) return null;
        return respuesta.json();
      })
      .then(function (filas) {
        var inmuebles = mapearFilas(filas);
        return inmuebles.length ? inmuebles : null;
      })
      .catch(function () { return null; })
      .finally(function () { if (temporizador) clearTimeout(temporizador); });
  }

  var api = {
    configValida: configValida,
    mapearFila: mapearFila,
    mapearFilas: mapearFilas,
    cargarDisponibles: cargarDisponibles
  };
  global.ROCA_SUPABASE_ADAPTER = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
