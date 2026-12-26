// ===== Galería ROCA (slides de fotos) =====
// PARA AGREGAR FOTOS REALES (cuando estén las de Google Drive):
// 1. Guarda las fotos en la carpeta  media/galeria/  con nombres
//    cortos, sin espacios ni tildes. Ej.: media/galeria/casa-norte-1.jpg
// 2. Agrega una línea por foto en la lista de abajo con su ruta,
//    un texto alternativo (alt) y el pie de foto (pie).
// 3. Borra las fotos marcadas como EJEMPLO.
// Recomendado: fotos horizontales de máximo 1600 px de ancho y
// menos de 300 KB cada una, para que carguen rápido en el celular.
const GALERIA_ROCA = [
  { src: 'img/portada.webp', alt: 'Casa moderna al atardecer en Popayán, Cauca', pie: 'ROCA Inmobiliaria & Constructora — Popayán, Cauca, Colombia' },
  { src: 'img/foto-pendiente-casa.webp', alt: 'Foto de ejemplo de una casa', pie: 'Ejemplo — aquí irá la foto real de una casa' },
  { src: 'img/foto-pendiente-apartamento.webp', alt: 'Foto de ejemplo de un apartamento', pie: 'Ejemplo — aquí irá la foto real de un apartamento' },
  { src: 'img/foto-pendiente-lote.webp', alt: 'Foto de ejemplo de un lote', pie: 'Ejemplo — aquí irá la foto real de un lote' }
];

(function initGaleria() {
  const pista = document.querySelector('#galeria-pista');
  if (!pista || !GALERIA_ROCA.length) return;
  const puntos = document.querySelector('#galeria-puntos');
  const btnAnterior = document.querySelector('#galeria-anterior');
  const btnSiguiente = document.querySelector('#galeria-siguiente');

  GALERIA_ROCA.forEach((foto, i) => {
    const figura = document.createElement('figure');
    figura.className = 'galeria-slide';
    const img = document.createElement('img');
    img.src = foto.src;
    img.alt = foto.alt;
    img.loading = i === 0 ? 'eager' : 'lazy';
    const pie = document.createElement('figcaption');
    pie.textContent = foto.pie;
    figura.append(img, pie);
    pista.append(figura);

    const punto = document.createElement('button');
    punto.type = 'button';
    punto.className = 'galeria-punto';
    punto.setAttribute('aria-label', 'Ir a la foto ' + (i + 1));
    punto.addEventListener('click', () => irA(i));
    puntos.append(punto);
  });

  let actual = 0;
  let temporizador = null;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function marcar() {
    [...puntos.children].forEach((p, i) => p.classList.toggle('is-active', i === actual));
  }
  function irA(i) {
    actual = (i + GALERIA_ROCA.length) % GALERIA_ROCA.length;
    pista.scrollTo({ left: actual * pista.clientWidth, behavior: reducido ? 'auto' : 'smooth' });
    marcar();
  }
  function avanzar() { irA(actual + 1); }
  function reproducir() {
    if (reducido || temporizador) return;
    temporizador = setInterval(avanzar, 4500);
  }
  function pausar() {
    clearInterval(temporizador);
    temporizador = null;
  }

  btnAnterior.addEventListener('click', () => { pausar(); irA(actual - 1); });
  btnSiguiente.addEventListener('click', () => { pausar(); irA(actual + 1); });

  // Al deslizar con el dedo (swipe) se pausa el avance automático
  // y se actualiza el punto según la foto visible.
  let scrollTimer = null;
  pista.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      actual = Math.round(pista.scrollLeft / pista.clientWidth);
      marcar();
    }, 80);
  }, { passive: true });
  pista.addEventListener('pointerdown', pausar);
  pista.addEventListener('touchstart', pausar, { passive: true });

  const seccion = document.querySelector('#galeria');
  seccion.addEventListener('mouseenter', pausar);
  seccion.addEventListener('mouseleave', reproducir);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pausar(); else reproducir();
  });

  marcar();
  reproducir();
})();
