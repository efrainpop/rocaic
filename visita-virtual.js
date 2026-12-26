// ===== Visita virtual ROCA (visor panorámico propio, sin librerías) =====
//
// ¿SE PUEDE ARMAR UNA VISITA VIRTUAL CON FOTOS? Sí, de dos maneras:
//
// A) FOTO 360 DE VERDAD (recomendada): una foto equirectangular
//    (proporción 2:1, ej. 4096×2048) tomada desde el centro del
//    espacio. El visitante arrastra y mira en todas direcciones,
//    como en las visitas de los museos. Se toma con:
//    - Cámara 360 (Insta360, Ricoh Theta, etc.): un disparo por espacio.
//    - Celular Android: app Google Street View / modo «Foto esférica»
//      de la cámara (giras siguiendo los puntos). En iPhone no viene
//      de fábrica; se puede usar una app de fotos esféricas.
//    Marca el espacio con  tipo: '360'.
//
// B) FOTO PANORÁMICA NORMAL: el modo «Panorámica» de cualquier
//    celular (barres de izquierda a derecha). No cubre techo ni
//    piso ni da la vuelta completa, pero el visor la deja arrastrar
//    de lado a lado y se siente como estar ahí. Marca tipo: 'panoramica'.
//
// CÓMO MONTAR LA VISITA DE UN INMUEBLE REAL:
// 1. Toma una foto por espacio (sala, cocina, habitaciones, baño,
//    patio), desde el centro, con buena luz y puertas abiertas.
// 2. Guárdalas en  media/visita/  con nombres cortos, sin espacios
//    ni tildes. Ej.: media/visita/casa-norte-sala.jpg
//    Tamaño recomendado: 360 → 4096×2048 JPG, menos de 1,5 MB;
//    panorámica → máximo 3000 px de ancho, menos de 600 KB.
// 3. Reemplaza la lista VISITA_VIRTUAL_ROCA de abajo: un bloque por
//    espacio con id, nombre, descripcion, src y tipo. Borra los
//    espacios marcados ejemplo: true.
// 4. Los «puntos» son los botones flotantes que llevan a otro
//    espacio: x/y es la posición en % dentro del visor y destino
//    es el id del espacio al que saltan. Ponlos sobre las puertas.
// 5. Sube la versión de la caché en service-worker.js.
//
// Los espacios actuales son EJEMPLO con fotos reales de interiores
// de Pexels (licencia Pexels: uso comercial libre, sin atribución
// obligatoria; se registran por transparencia):
// - Sala: Curtis Adams — https://www.pexels.com/photo/a-living-room-with-carpet-on-a-wooden-floor-7168071/
// - Cocina: Max Vakhtbovych — https://www.pexels.com/photo/modern-spacious-kitchen-with-light-furniture-6587896/
// - Habitación: Max Vakhtbovych — https://www.pexels.com/photo/luxury-bedroom-with-queen-bed-and-armchairs-6587906/
// No son fotos 360: son panorámicas anchas con arrastre limitado.
// Al montar un inmueble real se reemplazan por sus fotos propias.

const VISITA_VIRTUAL_ROCA = [
  {
    id: 'sala',
    nombre: 'Sala',
    descripcion: 'Ejemplo — aquí irá la foto 360 real de la sala.',
    src: 'media/visita/ejemplo-sala.webp',
    tipo: 'panoramica',
    ejemplo: true,
    puntos: [
      { destino: 'cocina', etiqueta: 'Ir a la cocina', x: 78, y: 55 },
      { destino: 'habitacion', etiqueta: 'Ir a la habitación', x: 18, y: 55 }
    ]
  },
  {
    id: 'cocina',
    nombre: 'Cocina',
    descripcion: 'Ejemplo — aquí irá la foto 360 real de la cocina.',
    src: 'media/visita/ejemplo-cocina.webp',
    tipo: 'panoramica',
    ejemplo: true,
    puntos: [
      { destino: 'sala', etiqueta: 'Volver a la sala', x: 22, y: 55 },
      { destino: 'habitacion', etiqueta: 'Ir a la habitación', x: 80, y: 55 }
    ]
  },
  {
    id: 'habitacion',
    nombre: 'Habitación',
    descripcion: 'Ejemplo — aquí irá la foto 360 real de la habitación.',
    src: 'media/visita/ejemplo-habitacion.webp',
    tipo: 'panoramica',
    ejemplo: true,
    puntos: [
      { destino: 'sala', etiqueta: 'Volver a la sala', x: 50, y: 58 }
    ]
  }
];

(function initVisitaVirtual() {
  const lienzo = document.querySelector('#visita-lienzo');
  if (!lienzo || !VISITA_VIRTUAL_ROCA.length) return;

  const marco = document.querySelector('#visita-marco');
  const titulo = document.querySelector('#visita-espacio');
  const descripcion = document.querySelector('#visita-descripcion');
  const insignia = document.querySelector('#visita-ejemplo');
  const capaPuntos = document.querySelector('#visita-puntos');
  const miniaturas = document.querySelector('#visita-miniaturas');
  const estado = document.querySelector('#visita-estado');
  const ctx = lienzo.getContext('2d');
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let actual = 0;
  let imagen = null;
  let cargada = false;
  // Posición de la mirada: desplazamiento horizontal/vertical en
  // píxeles de pantalla y nivel de zoom (1 = vista normal).
  let desplazamientoX = 0;
  let desplazamientoY = 0;
  let zoom = 1;
  let interactuo = false;

  function espacio() { return VISITA_VIRTUAL_ROCA[actual]; }
  function es360() { return espacio().tipo === '360'; }

  function ajustarLienzo() {
    const rect = marco.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    lienzo.width = Math.max(1, Math.round(rect.width * dpr));
    lienzo.height = Math.max(1, Math.round(rect.height * dpr));
    dibujar();
  }

  // Dibuja la panorámica como un cilindro: la foto se repite en
  // horizontal si es 360 (vuelta completa sin fin) y se detiene en
  // los bordes si es panorámica normal.
  function dibujar() {
    const W = lienzo.width;
    const H = lienzo.height;
    ctx.fillStyle = '#142542';
    ctx.fillRect(0, 0, W, H);
    if (!cargada || !imagen) return;

    // La foto cubre todo el alto; con zoom crece en ambas direcciones.
    const escala = (H / imagen.naturalHeight) * zoom;
    const anchoFoto = imagen.naturalWidth * escala;
    const altoFoto = imagen.naturalHeight * escala;

    if (!es360()) {
      // Panorámica normal: no dejar ver más allá de los bordes.
      const maxX = Math.max(0, (anchoFoto - W) / 2);
      const maxY = Math.max(0, (altoFoto - H) / 2);
      desplazamientoX = Math.min(maxX, Math.max(-maxX, desplazamientoX));
      desplazamientoY = Math.min(maxY, Math.max(-maxY, desplazamientoY));
    } else {
      const maxY = Math.max(0, (altoFoto - H) / 2);
      desplazamientoY = Math.min(maxY, Math.max(-maxY, desplazamientoY));
    }

    const centroX = W / 2 + desplazamientoX;
    const y = (H - altoFoto) / 2 + desplazamientoY;

    if (es360()) {
      // Repetir la foto las veces que haga falta para la vuelta completa.
      let x = centroX - anchoFoto / 2;
      x = ((x % anchoFoto) + anchoFoto) % anchoFoto - anchoFoto;
      for (; x < W; x += anchoFoto) {
        ctx.drawImage(imagen, x, y, anchoFoto, altoFoto);
      }
    } else {
      ctx.drawImage(imagen, centroX - anchoFoto / 2, y, anchoFoto, altoFoto);
    }
  }

  function cargarEspacio(indice) {
    actual = (indice + VISITA_VIRTUAL_ROCA.length) % VISITA_VIRTUAL_ROCA.length;
    const datos = espacio();
    titulo.textContent = datos.nombre;
    descripcion.textContent = datos.descripcion;
    insignia.hidden = !datos.ejemplo;
    desplazamientoX = 0;
    desplazamientoY = 0;
    zoom = 1;
    cargada = false;
    estado.textContent = 'Cargando ' + datos.nombre.toLowerCase() + '…';
    estado.hidden = false;

    const img = new Image();
    img.onload = () => {
      imagen = img;
      cargada = true;
      estado.hidden = true;
      dibujar();
    };
    img.onerror = () => {
      estado.textContent = 'No se pudo cargar la foto de este espacio.';
      estado.hidden = false;
    };
    img.src = datos.src;

    // Puntos de navegación (sobre las puertas, en una visita real).
    capaPuntos.replaceChildren();
    (datos.puntos || []).forEach((punto) => {
      const destino = VISITA_VIRTUAL_ROCA.findIndex((e) => e.id === punto.destino);
      if (destino < 0) return;
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'visita-punto';
      boton.style.left = punto.x + '%';
      boton.style.top = punto.y + '%';
      boton.setAttribute('aria-label', punto.etiqueta);
      boton.innerHTML = '<span aria-hidden="true">➜</span><small></small>';
      boton.querySelector('small').textContent =
        VISITA_VIRTUAL_ROCA[destino].nombre;
      boton.addEventListener('click', () => cargarEspacio(destino));
      capaPuntos.append(boton);
    });

    [...miniaturas.children].forEach((mini, i) => {
      mini.classList.toggle('is-active', i === actual);
      mini.setAttribute('aria-current', i === actual ? 'true' : 'false');
    });
    dibujar();
  }

  // Miniaturas / mapa de espacios.
  VISITA_VIRTUAL_ROCA.forEach((datos, i) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'visita-miniatura';
    boton.setAttribute('aria-label', 'Ver ' + datos.nombre);
    const img = document.createElement('img');
    img.src = datos.src;
    img.alt = '';
    img.loading = 'lazy';
    const nombre = document.createElement('span');
    nombre.textContent = datos.nombre + (datos.ejemplo ? ' · Ejemplo' : '');
    boton.append(img, nombre);
    boton.addEventListener('click', () => cargarEspacio(i));
    miniaturas.append(boton);
  });

  // Arrastre con dedo o mouse + zoom con dos dedos (pinch).
  const punteros = new Map();
  let distanciaPinch = 0;

  marco.addEventListener('pointerdown', (evento) => {
    // Los botones (puntos y controles) reciben su clic normal:
    // el arrastre solo empieza sobre la foto.
    if (evento.target.closest('button')) return;
    marco.setPointerCapture(evento.pointerId);
    punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
    interactuo = true;
    marco.classList.add('is-dragging');
  });

  marco.addEventListener('pointermove', (evento) => {
    if (!punteros.has(evento.pointerId)) return;
    const anterior = punteros.get(evento.pointerId);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (punteros.size === 1) {
      desplazamientoX += (evento.clientX - anterior.x) * dpr;
      desplazamientoY += (evento.clientY - anterior.y) * dpr;
      dibujar();
    }
    punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
    if (punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      const distancia = Math.hypot(a.x - b.x, a.y - b.y);
      if (distanciaPinch > 0) {
        zoom = Math.min(3, Math.max(1, zoom * (distancia / distanciaPinch)));
        dibujar();
      }
      distanciaPinch = distancia;
    }
  });

  function soltarPuntero(evento) {
    punteros.delete(evento.pointerId);
    if (punteros.size < 2) distanciaPinch = 0;
    if (!punteros.size) marco.classList.remove('is-dragging');
  }
  marco.addEventListener('pointerup', soltarPuntero);
  marco.addEventListener('pointercancel', soltarPuntero);

  marco.addEventListener('wheel', (evento) => {
    evento.preventDefault();
    interactuo = true;
    zoom = Math.min(3, Math.max(1, zoom * (evento.deltaY < 0 ? 1.12 : 0.89)));
    dibujar();
  }, { passive: false });

  // Teclado: flechas para mirar, + / − para zoom.
  marco.addEventListener('keydown', (evento) => {
    const paso = 60;
    if (evento.key === 'ArrowLeft') desplazamientoX += paso;
    else if (evento.key === 'ArrowRight') desplazamientoX -= paso;
    else if (evento.key === 'ArrowUp') desplazamientoY += paso;
    else if (evento.key === 'ArrowDown') desplazamientoY -= paso;
    else if (evento.key === '+' || evento.key === '=') zoom = Math.min(3, zoom * 1.2);
    else if (evento.key === '-') zoom = Math.max(1, zoom / 1.2);
    else return;
    evento.preventDefault();
    interactuo = true;
    dibujar();
  });

  document.querySelector('#visita-zoom-mas').addEventListener('click', () => {
    zoom = Math.min(3, zoom * 1.3); dibujar();
  });
  document.querySelector('#visita-zoom-menos').addEventListener('click', () => {
    zoom = Math.max(1, zoom / 1.3); dibujar();
  });
  document.querySelector('#visita-centrar').addEventListener('click', () => {
    desplazamientoX = 0; desplazamientoY = 0; zoom = 1; dibujar();
  });
  document.querySelector('#visita-anterior').addEventListener('click', () => cargarEspacio(actual - 1));
  document.querySelector('#visita-siguiente').addEventListener('click', () => cargarEspacio(actual + 1));

  const btnPantalla = document.querySelector('#visita-pantalla-completa');
  if (!document.fullscreenEnabled || !marco.requestFullscreen) {
    btnPantalla.hidden = true;
  } else {
    btnPantalla.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else marco.requestFullscreen().catch(() => {});
    });
    document.addEventListener('fullscreenchange', ajustarLienzo);
  }

  // Giro suave de invitación hasta que la persona toca el visor.
  if (!reducido) {
    const girar = () => {
      if (!interactuo && cargada && !document.hidden) {
        desplazamientoX -= 0.6;
        dibujar();
      }
      requestAnimationFrame(girar);
    };
    requestAnimationFrame(girar);
  }

  window.addEventListener('resize', ajustarLienzo);
  ajustarLienzo();
  cargarEspacio(0);
})();
