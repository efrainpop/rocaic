// Portal de inmuebles de ROCA: buscador, filtros, tarjetas y fichas.
// Datos: inmuebles.js (const INMUEBLES) como respaldo siempre. Si
// supabase-config.js trae Project URL + clave anon/publishable, el
// adaptador de solo lectura (supabase-adapter.js) reemplaza la lista
// por los inmuebles 'disponible' de Supabase; sin config, con error
// de red o sin filas, se queda el respaldo sin cambiar lo visible.
(function () {
  "use strict";

  var WHATSAPP = "573118314902";
  var FAV_KEY = "roca-favoritos";

  var grid = document.getElementById("resultados-grid");
  var count = document.getElementById("resultados-conteo");
  var empty = document.getElementById("resultados-vacio");
  if (!grid || typeof INMUEBLES === "undefined") return;

  var datosInmuebles = INMUEBLES.slice();

  var filters = {
    operacion: "todos",
    texto: "",
    tipo: "todos",
    zona: "todas",
    precioMin: null,
    precioMax: null,
    habitaciones: 0,
    banos: 0,
    areaMin: null,
    soloFavoritos: false,
    orden: "destacados"
  };

  function favoritos() {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function guardarFavoritos(lista) {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(lista));
    } catch (e) { /* almacenamiento no disponible */ }
  }

  function precioTexto(inmueble) {
    if (inmueble.precio == null) return "Precio por confirmar";
    var valor = "$" + inmueble.precio.toLocaleString("es-CO");
    return inmueble.operacion === "arriendo" ? valor + " / mes" : valor;
  }

  function whatsappLink(inmueble) {
    var mensaje = "Hola ROCA, quiero información sobre: " + inmueble.titulo +
      " (" + inmueble.zona + ", Popayán).";
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
  }

  function escapar(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function caracteristicas(inmueble) {
    var partes = [];
    if (inmueble.habitaciones != null) partes.push(inmueble.habitaciones + " hab.");
    if (inmueble.banos != null) partes.push(inmueble.banos + " baños");
    if (inmueble.area != null) partes.push(inmueble.area + " m²");
    return partes.join(" · ");
  }

  function coincide(inmueble) {
    if (filters.operacion !== "todos" && inmueble.operacion !== filters.operacion) return false;
    if (filters.tipo !== "todos" && inmueble.tipo !== filters.tipo) return false;
    if (filters.zona !== "todas" && inmueble.zona !== filters.zona) return false;
    if (filters.habitaciones > 0 && (inmueble.habitaciones == null || inmueble.habitaciones < filters.habitaciones)) return false;
    if (filters.banos > 0 && (inmueble.banos == null || inmueble.banos < filters.banos)) return false;
    if (filters.areaMin != null && (inmueble.area == null || inmueble.area < filters.areaMin)) return false;
    if (filters.soloFavoritos && favoritos().indexOf(inmueble.id) === -1) return false;
    if (filters.precioMin != null && (inmueble.precio == null || inmueble.precio < filters.precioMin)) return false;
    if (filters.precioMax != null && (inmueble.precio == null || inmueble.precio > filters.precioMax)) return false;
    if (filters.texto) {
      var buscado = filters.texto.toLowerCase();
      var texto = (inmueble.titulo + " " + inmueble.zona + " " + inmueble.tipo + " " + inmueble.descripcion).toLowerCase();
      if (texto.indexOf(buscado) === -1) return false;
    }
    return true;
  }

  function ordenar(lista) {
    var copia = lista.slice();
    if (filters.orden === "precio-menor") {
      copia.sort(function (a, b) { return (a.precio == null ? Infinity : a.precio) - (b.precio == null ? Infinity : b.precio); });
    } else if (filters.orden === "precio-mayor") {
      copia.sort(function (a, b) { return (b.precio == null ? -Infinity : b.precio) - (a.precio == null ? -Infinity : a.precio); });
    } else {
      copia.sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0); });
    }
    return copia;
  }

  function tarjeta(inmueble, favs) {
    var esFav = favs.indexOf(inmueble.id) !== -1;
    var foto = (inmueble.fotos && inmueble.fotos[0]) || "img/foto-pendiente-casa.webp";
    var etiqueta = inmueble.operacion === "venta" ? "Venta" : "Arriendo";
    var carac = caracteristicas(inmueble);
    return '' +
      '<article class="property-card">' +
        '<div class="property-media">' +
          '<button type="button" class="card-open" data-abrir="' + escapar(inmueble.id) + '" aria-label="Ver ficha de ' + escapar(inmueble.titulo) + '">' +
            '<img src="' + escapar(foto) + '" loading="lazy" decoding="async" width="720" height="420" alt="Foto de ' + escapar(inmueble.titulo) + '">' +
          '</button>' +
          '<span class="op-tag">' + etiqueta + '</span>' +
          (inmueble.id.indexOf("ejemplo-") === 0 ? '<span class="example-badge">Ejemplo</span>' : '') +
          (inmueble.estado && inmueble.estado !== "disponible" ? '<span class="state-badge">' + escapar(inmueble.estado) + '</span>' : '') +
          (inmueble.fotos && inmueble.fotos.length > 1 ? '<span class="photo-count">' + inmueble.fotos.length + ' fotos</span>' : '') +
          '<button type="button" class="fav-button' + (esFav ? " is-fav" : "") + '" data-fav="' + escapar(inmueble.id) + '" aria-pressed="' + esFav + '" aria-label="' + (esFav ? "Quitar de favoritos: " : "Guardar en favoritos: ") + escapar(inmueble.titulo) + '">' +
            '<span aria-hidden="true">' + (esFav ? "♥" : "♡") + '</span>' +
          '</button>' +
        '</div>' +
        '<div class="property-body">' +
          '<p class="property-price">' + escapar(precioTexto(inmueble)) + '</p>' +
          '<h3><button type="button" class="card-title" data-abrir="' + escapar(inmueble.id) + '">' + escapar(inmueble.titulo) + '</button></h3>' +
          '<p class="property-neighborhood">' + escapar(inmueble.zona) + ', Popayán</p>' +
          (carac ? '<p class="property-features">' + escapar(carac) + '</p>' : '') +
          '<a class="button button-property" href="' + whatsappLink(inmueble) + '" target="_blank" rel="noopener">Consultar por WhatsApp</a>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var favs = favoritos();
    var lista = ordenar(datosInmuebles.filter(coincide));
    grid.innerHTML = lista.map(function (i) { return tarjeta(i, favs); }).join("");
    count.textContent = lista.length === 1
      ? "1 inmueble encontrado"
      : lista.length + " inmuebles encontrados";
    var favBtn = document.getElementById("filtro-favoritos");
    var favCount = document.getElementById("favoritos-conteo");
    if (favCount) favCount.textContent = "(" + favs.length + ")";
    if (favBtn) {
      favBtn.setAttribute("aria-pressed", filters.soloFavoritos ? "true" : "false");
      favBtn.classList.toggle("is-active", filters.soloFavoritos);
    }
    empty.hidden = lista.length > 0;
    grid.hidden = lista.length === 0;
  }

  // ---------- Ficha detalle ----------
  var dialog = document.getElementById("ficha-dialog");
  var fichaContenido = document.getElementById("ficha-contenido");

  function abrirFicha(inmueble) {
    var fotos = (inmueble.fotos && inmueble.fotos.length) ? inmueble.fotos : ["img/foto-pendiente-casa.webp"];
    var carac = caracteristicas(inmueble);
    fichaContenido.innerHTML =
      '<div class="ficha-galeria">' +
        '<img id="ficha-foto" src="' + escapar(fotos[0]) + '" width="960" height="560" alt="Foto de ' + escapar(inmueble.titulo) + '">' +
        (fotos.length > 1
          ? '<div class="ficha-miniaturas">' + fotos.map(function (f, i) {
              return '<button type="button" data-foto="' + escapar(f) + '" aria-label="Ver foto ' + (i + 1) + ' de ' + escapar(inmueble.titulo) + '"><img src="' + escapar(f) + '" alt="" loading="lazy"></button>';
            }).join("") + '</div>'
          : '') +
      '</div>' +
      '<div class="ficha-info">' +
        '<p class="property-price">' + escapar(precioTexto(inmueble)) + '</p>' +
        '<h2 id="ficha-titulo">' + escapar(inmueble.titulo) + '</h2>' +
        '<p class="property-neighborhood">' + escapar(inmueble.zona) + ', Popayán · ' + (inmueble.operacion === "venta" ? "Venta" : "Arriendo") + '</p>' +
        (carac ? '<p class="property-features">' + escapar(carac) + '</p>' : '') +
        '<p class="ficha-descripcion">' + escapar(inmueble.descripcion) + '</p>' +
        '<div class="ficha-acciones">' +
          '<a class="button button-primary" href="' + whatsappLink(inmueble) + '" target="_blank" rel="noopener">Consultar por WhatsApp</a>' +
          '<button type="button" class="button button-outline" data-fav="' + escapar(inmueble.id) + '">' + (favoritos().indexOf(inmueble.id) !== -1 ? "♥ En favoritos" : "♡ Guardar favorito") + '</button>' +
          '<button type="button" class="button button-outline" data-compartir="' + escapar(inmueble.id) + '">Compartir</button>' +
        '</div>' +
        '<p class="ficha-aviso" id="ficha-aviso" role="status"></p>' +
      '</div>';
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    try {
      history.replaceState(null, "", "?inmueble=" + encodeURIComponent(inmueble.id));
    } catch (e) { /* file:// sin historial */ }
  }

  function cerrarFicha() {
    if (dialog.open) dialog.close();
    try {
      history.replaceState(null, "", location.pathname + location.hash);
    } catch (e) { /* file:// sin historial */ }
  }

  document.getElementById("ficha-cerrar").addEventListener("click", cerrarFicha);
  dialog.addEventListener("click", function (evento) {
    if (evento.target === dialog) cerrarFicha();
  });

  document.addEventListener("click", function (evento) {
    var abrir = evento.target.closest("[data-abrir]");
    if (abrir) {
      var inmueble = datosInmuebles.find(function (i) { return i.id === abrir.getAttribute("data-abrir"); });
      if (inmueble) abrirFicha(inmueble);
      return;
    }
    var fav = evento.target.closest("[data-fav]");
    if (fav) {
      var id = fav.getAttribute("data-fav");
      var lista = favoritos();
      var pos = lista.indexOf(id);
      if (pos === -1) lista.push(id); else lista.splice(pos, 1);
      guardarFavoritos(lista);
      render();
      return;
    }
    var mini = evento.target.closest("[data-foto]");
    if (mini) {
      document.getElementById("ficha-foto").src = mini.getAttribute("data-foto");
      return;
    }
    var compartir = evento.target.closest("[data-compartir]");
    if (compartir) {
      var idC = compartir.getAttribute("data-compartir");
      var inm = datosInmuebles.find(function (i) { return i.id === idC; });
      var url = location.origin + location.pathname + "?inmueble=" + encodeURIComponent(idC);
      var aviso = document.getElementById("ficha-aviso");
      if (navigator.share) {
        navigator.share({ title: inm ? inm.titulo : "ROCA Inmobiliaria", url: url }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function () {
          if (aviso) aviso.textContent = "Enlace copiado.";
        }).catch(function () {
          if (aviso) aviso.textContent = url;
        });
      } else if (aviso) {
        aviso.textContent = url;
      }
    }
  });

  // ---------- Buscador del hero ----------
  var tabs = document.querySelectorAll("[data-buscar-operacion]");
  var heroOperacion = "venta";
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      heroOperacion = tab.getAttribute("data-buscar-operacion");
      tabs.forEach(function (t) {
        var activa = t === tab;
        t.classList.toggle("is-active", activa);
        t.setAttribute("aria-selected", activa ? "true" : "false");
      });
    });
  });

  function numeroONull(valor) {
    var n = parseInt(String(valor).replace(/[^\d]/g, ""), 10);
    return isNaN(n) || n <= 0 ? null : n;
  }

  var formBuscar = document.getElementById("buscador-form");
  if (formBuscar) {
    formBuscar.addEventListener("submit", function (evento) {
      evento.preventDefault();
      filters.operacion = heroOperacion;
      filters.texto = document.getElementById("buscar-texto").value.trim();
      filters.tipo = document.getElementById("buscar-tipo").value;
      filters.precioMax = numeroONull(document.getElementById("buscar-precio-max").value);
      filters.habitaciones = parseInt(document.getElementById("buscar-habitaciones").value, 10) || 0;
      sincronizarFiltros();
      render();
      document.getElementById("inmuebles").scrollIntoView({ behavior: "smooth" });
    });
  }

  // ---------- Filtros de resultados ----------
  var elOperacion = document.getElementById("filtro-operacion");
  var elTipo = document.getElementById("filtro-tipo");
  var elZona = document.getElementById("filtro-zona");
  var elMin = document.getElementById("filtro-precio-min");
  var elMax = document.getElementById("filtro-precio-max");
  var elHab = document.getElementById("filtro-habitaciones");
  var elOrden = document.getElementById("filtro-orden");
  var elBanos = document.getElementById("filtro-banos");
  var elAreaMin = document.getElementById("filtro-area-min");

  function reconstruirZonas() {
    var zonas = [];
    datosInmuebles.forEach(function (i) {
      if (zonas.indexOf(i.zona) === -1) zonas.push(i.zona);
    });
    zonas.sort();
    var seleccion = elZona.value;
    elZona.querySelectorAll("option:not(:first-child)").forEach(function (o) { o.remove(); });
    zonas.forEach(function (zona) {
      var opcion = document.createElement("option");
      opcion.value = zona;
      opcion.textContent = zona;
      elZona.appendChild(opcion);
    });
    elZona.value = zonas.indexOf(seleccion) !== -1 ? seleccion : "todas";
    filters.zona = elZona.value;
  }
  reconstruirZonas();

  function sincronizarFiltros() {
    elOperacion.value = filters.operacion;
    elTipo.value = filters.tipo;
    elZona.value = filters.zona;
    elMin.value = filters.precioMin == null ? "" : filters.precioMin;
    elMax.value = filters.precioMax == null ? "" : filters.precioMax;
    elHab.value = String(filters.habitaciones);
    if (elBanos) elBanos.value = String(filters.banos);
    if (elAreaMin) elAreaMin.value = filters.areaMin == null ? "" : filters.areaMin;
    elOrden.value = filters.orden;
  }

  [elOperacion, elTipo, elZona, elHab, elOrden, elBanos].forEach(function (el) {
    if (!el) return;
    el.addEventListener("change", function () {
      filters.operacion = elOperacion.value;
      filters.tipo = elTipo.value;
      filters.zona = elZona.value;
      filters.habitaciones = parseInt(elHab.value, 10) || 0;
      filters.banos = elBanos ? (parseInt(elBanos.value, 10) || 0) : 0;
      filters.orden = elOrden.value;
      render();
    });
  });
  [elMin, elMax, elAreaMin].forEach(function (el) {
    if (!el) return;
    el.addEventListener("input", function () {
      filters.precioMin = numeroONull(elMin.value);
      filters.precioMax = numeroONull(elMax.value);
      filters.areaMin = elAreaMin ? numeroONull(elAreaMin.value) : null;
      render();
    });
  });

  document.getElementById("filtro-limpiar").addEventListener("click", function () {
    filters = {
      operacion: "todos", texto: "", tipo: "todos", zona: "todas",
      precioMin: null, precioMax: null, habitaciones: 0, banos: 0,
      areaMin: null, soloFavoritos: false, orden: "destacados"
    };
    document.getElementById("buscar-texto").value = "";
    sincronizarFiltros();
    render();
  });

  // Enlaces del menú Comprar / Arrendar fijan la operación.
  document.querySelectorAll("[data-nav-operacion]").forEach(function (enlace) {
    enlace.addEventListener("click", function () {
      filters.operacion = enlace.getAttribute("data-nav-operacion");
      sincronizarFiltros();
      render();
    });
  });

  var favToggle = document.getElementById("filtro-favoritos");
  if (favToggle) {
    favToggle.addEventListener("click", function () {
      filters.soloFavoritos = !filters.soloFavoritos;
      render();
    });
  }

  var vistaToggle = document.getElementById("vista-toggle");
  function aplicarVista(lista) {
    grid.classList.toggle("is-list", lista);
    if (vistaToggle) {
      vistaToggle.textContent = lista ? "Vista cuadrícula" : "Vista lista";
      vistaToggle.setAttribute("aria-pressed", lista ? "true" : "false");
    }
    try { localStorage.setItem("roca-vista", lista ? "lista" : "cuadricula"); } catch (e) {}
  }
  var vistaGuardada = null;
  try { vistaGuardada = localStorage.getItem("roca-vista"); } catch (e) {}
  aplicarVista(vistaGuardada === "lista");
  if (vistaToggle) {
    vistaToggle.addEventListener("click", function () {
      aplicarVista(!grid.classList.contains("is-list"));
    });
  }

  document.querySelectorAll("[data-busqueda-rapida]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      filters.operacion = chip.getAttribute("data-operacion") || "todos";
      filters.tipo = chip.getAttribute("data-tipo") || "todos";
      filters.texto = "";
      filters.soloFavoritos = false;
      document.getElementById("buscar-texto").value = "";
      sincronizarFiltros();
      render();
      document.getElementById("inmuebles").scrollIntoView({ behavior: "smooth" });
    });
  });

  render();

  // Abrir ficha si la URL trae ?inmueble=id
  var params = new URLSearchParams(location.search);
  var idUrl = params.get("inmueble");
  if (idUrl) {
    var inicial = datosInmuebles.find(function (i) { return i.id === idUrl; });
    if (inicial) abrirFicha(inicial);
  }

  // Supabase (solo lectura) si hay configuración; si no, respaldo local.
  if (window.ROCA_SUPABASE_ADAPTER && window.ROCA_SUPABASE_CONFIG) {
    window.ROCA_SUPABASE_ADAPTER
      .cargarDisponibles(window.ROCA_SUPABASE_CONFIG)
      .then(function (remotos) {
        if (!remotos || !remotos.length) return;
        datosInmuebles = remotos;
        reconstruirZonas();
        render();
        if (idUrl) {
          var remoto = datosInmuebles.find(function (i) { return i.id === idUrl; });
          if (remoto) abrirFicha(remoto);
        }
      })
      .catch(function () { /* se queda el respaldo de inmuebles.js */ });
  }
})();
